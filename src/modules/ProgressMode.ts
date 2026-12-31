import { DataManager, createEmptyProgress, isLearnableStructure } from "../utils/DataManager";
import { SYSTEM_ORDER, sortByOrder, systemLabel } from "../ui/constants";
import { escapeHtml } from "../utils/text";
import { mergeImportedProgress, normalizeProgress } from "../utils/progressData";
import { renderEmptyState, renderIcon } from "../ui/icons";
import { UI } from "../i18n/de";

const percent = (value: number, digits = 0) =>
  `${value.toLocaleString("de-DE", { minimumFractionDigits: digits, maximumFractionDigits: digits })} %`;
import { UIManager } from "../utils/UIManager";
import { SettingsManager } from "../utils/SettingsManager";
import { Structure, BodySystem, ProgressData } from "../types";

export class ProgressMode {
  private dataManager: DataManager;
  private uiManager: UIManager;
  private settingsManager: SettingsManager;

  private progressData: ProgressData | null = null;
  private isActive = false;

  constructor(dataManager: DataManager, uiManager: UIManager, settingsManager: SettingsManager) {
    this.dataManager = dataManager;
    this.uiManager = uiManager;
    this.settingsManager = settingsManager;
  }

  setActive(active: boolean): void {
    this.isActive = active;
    if (active) {
      this.initMode();
    } else {
      this.cleanup();
    }
  }

  private async initMode(): Promise<void> {
    this.progressData = await this.dataManager.loadProgress() ?? createEmptyProgress();
    if (!this.isActive) return; // Modus während des Ladens verlassen
    this.renderDashboard();
  }


  private renderDashboard(): void {
    const container = document.getElementById("canvas-container")!;
    container.innerHTML = this.getDashboardHTML();
    this.bindEvents();
    this.updateStats();
  }

  private getDashboardHTML(): string {
    return `
      <div class="page">
        <div class="page-inner">
        <h2 class="page-title">${UI.progressTitle}</h2>

        <div class="stat-row" id="overview-cards"></div>

        <div class="page-section">
          <h3 class="page-section-title">${UI.progressBySystemTitle}</h3>
          <div id="system-progress"></div>
        </div>

        <div class="page-section">
          <h3 class="page-section-title">${UI.weakStructuresTitle}</h3>
          <div class="weak-list" id="weak-structures"></div>
        </div>

        <div class="page-section">
          <h3 class="page-section-title">${UI.streakStatsTitle}</h3>
          <div class="stat-row" id="streak-stats"></div>
        </div>

        <div class="page-actions">
          <button class="btn" id="export-progress">${renderIcon("download")}${UI.exportProgressButton}</button>
          <button class="btn" id="import-progress">${renderIcon("upload")}${UI.importProgressButton}</button>
          <button class="btn btn-danger" id="reset-progress">${renderIcon("trash")}${UI.resetProgressButton}</button>
        </div>
        <input type="file" id="import-file" accept=".json" style="display: none;">
        </div>
      </div>
    `;
  }

  private bindEvents(): void {
    document.getElementById("export-progress")!.addEventListener("click", () => this.exportProgress());
    document.getElementById("import-progress")!.addEventListener("click", () => document.getElementById("import-file")!.click());
    document.getElementById("import-file")!.addEventListener("change", (e) => this.importProgress(e));
    document.getElementById("reset-progress")!.addEventListener("click", () => this.confirmReset());
  }

  private async updateStats(): Promise<void> {
    this.renderOverviewCards();
    this.renderSystemProgress();
    this.renderWeakStructures();
    this.renderStreakStats();
  }

  private renderOverviewCards(): void {
    const container = document.getElementById("overview-cards")!;
    const totalStructures = this.dataManager.getAllStructures().filter(isLearnableStructure).length;
    const totalQuizzes = this.progressData!.quizResults.length;
    const correctQuizzes = this.progressData!.quizResults.filter(r => r.correct).length;
    const accuracy = percent(totalQuizzes > 0 ? (correctQuizzes / totalQuizzes) * 100 : 0, 1);
    const reviewedCards = this.progressData!.flashcardProgress.length;
    const masteredCards = this.progressData!.flashcardProgress.filter(p => p.interval >= 30).length;

    container.innerHTML = `
      <div class="progress-card stat">
        <span class="stat-label">${UI.totalStructuresTitle}</span>
        <span class="stat-value">${totalStructures.toLocaleString("de-DE")}</span>
      </div>
      <div class="progress-card stat">
        <span class="stat-label">${UI.quizAccuracyTitle}</span>
        <span class="stat-value">${accuracy}</span>
      </div>
      <div class="progress-card stat">
        <span class="stat-label">${UI.quizTotalTitle}</span>
        <span class="stat-value">${totalQuizzes}</span>
      </div>
      <div class="progress-card stat">
        <span class="stat-label">${UI.flashcardsLearnedTitle}</span>
        <span class="stat-value">${reviewedCards}</span>
      </div>
      <div class="progress-card stat">
        <span class="stat-label">${UI.masteredTitle}</span>
        <span class="stat-value">${masteredCards}</span>
      </div>
      <div class="progress-card stat">
        <span class="stat-label">${UI.bookmarksTitle}</span>
        <span class="stat-value">${this.progressData!.bookmarks.length}</span>
      </div>
    `;
  }

  private renderSystemProgress(): void {
    const container = document.getElementById("system-progress")!;
    const systems = sortByOrder(
      [...new Set(this.dataManager.getAllStructures().map(structure => structure.system))] as BodySystem[],
      SYSTEM_ORDER
    );
    const quizzes = this.progressData!.quizResults;
    const cards = this.progressData!.flashcardProgress;

    const rows = systems.map(system => {
      const systemStructures = this.dataManager.getStructuresBySystemSync(system).filter(isLearnableStructure);
      if (systemStructures.length === 0) return "";
      const systemIds = new Set(systemStructures.map(structure => structure.id));
      const systemQuizzes = quizzes.filter(result => systemIds.has(result.structureId));
      const correct = systemQuizzes.filter(result => result.correct).length;
      const total = systemQuizzes.length;
      const reviewedCards = cards.filter(card => systemIds.has(card.structureId)).length;
      const cardProgress = (reviewedCards / systemStructures.length) * 100;

      return `
        <tr>
          <th scope="row"><span class="table-name"><span class="system-dot" style="background: ${this.settingsManager.getSystemColor(system)}"></span>${escapeHtml(systemLabel(system))}</span></th>
          <td>${correct} / ${total}</td>
          <td>${total > 0 ? percent((correct / total) * 100) : `<span class="table-empty">–</span>`}</td>
          <td>${reviewedCards} / ${systemStructures.length.toLocaleString("de-DE")}</td>
          <td><div class="meter" role="img" aria-label="${percent(cardProgress)}"><div class="meter-fill" style="width: ${cardProgress}%"></div></div></td>
        </tr>`;
    }).join("");

    container.innerHTML = `
      <table class="data-table">
        <thead><tr>
          <th scope="col">${UI.systemWord}</th>
          <th scope="col">${UI.quizWord}</th>
          <th scope="col">${UI.accuracyColumn}</th>
          <th scope="col">${UI.cardsWord}</th>
          <th scope="col">${UI.reviewedShareColumn}</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
  }

  private renderWeakStructures(): void {
    const container = document.getElementById("weak-structures")!;
    const structureStats = new Map<string, { correct: number; total: number; structure: Structure }>();

    this.progressData!.quizResults.forEach(r => {
      const structure = this.dataManager.getStructureSync(r.structureId);
      if (!structure) return;
      const stats = structureStats.get(r.structureId) || { correct: 0, total: 0, structure };
      stats.total++;
      if (r.correct) stats.correct++;
      structureStats.set(r.structureId, stats);
    });

    const weak = Array.from(structureStats.values())
      .filter(s => s.total >= 3 && s.correct / s.total < 0.6)
      .sort((a, b) => (a.correct / a.total) - (b.correct / b.total))
      .slice(0, 20);

    if (weak.length === 0) {
      container.innerHTML = renderEmptyState("chart", UI.weakStructuresEmpty);
      return;
    }

    container.innerHTML = weak.map(w => {
      const structure = w.structure;
      const accuracy = percent((w.correct / w.total) * 100);
      const color = getComputedStyle(document.documentElement).getPropertyValue(`--system-${structure.system}`).trim() || "#888";
      const name = this.settingsManager.getLabel(structure);
      return `
        <div class="weak-item" data-id="${structure.id}">
          <div class="system-dot" style="background: ${color}"></div>
          <span class="weak-item-name">${escapeHtml(name)}</span>
          <span class="weak-item-accuracy">${accuracy} (${w.correct}/${w.total})</span>
        </div>
      `;
    }).join("");

    container.querySelectorAll(".weak-item").forEach(item => {
      item.addEventListener("click", () => {
        this.uiManager.selectStructure((item as HTMLElement).dataset.id!);
        this.uiManager.togglePanel();
      });
    });
  }

  private renderStreakStats(): void {
    const container = document.getElementById("streak-stats")!;
    const quizDates = new Set(this.progressData!.quizResults.map(r => r.timestamp.split("T")[0]));
    const cardDates = new Set(this.progressData!.flashcardProgress.map(p => p.lastReview.split("T")[0]));
    const allDates = new Set([...quizDates, ...cardDates]);

    const sortedDates = Array.from(allDates).sort();
    let streak = 0;
    let currentStreak = 0;
    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

    for (let i = sortedDates.length - 1; i >= 0; i--) {
      const expectedDate = new Date(Date.now() - (sortedDates.length - 1 - i) * 86400000).toISOString().split("T")[0];
      if (sortedDates[i] === expectedDate || (i === sortedDates.length - 1 && (sortedDates[i] === today || sortedDates[i] === yesterday))) {
        currentStreak++;
      } else {
        break;
      }
    }
    streak = currentStreak;

    const totalStudyDays = allDates.size;
    const thisWeek = Array.from(allDates).filter(d => {
      const date = new Date(d);
      const weekAgo = new Date(Date.now() - 7 * 86400000);
      return date >= weekAgo;
    }).length;

    const totalTime = this.progressData!.quizResults.reduce((sum, r) => sum + r.responseTime, 0);
    const timed = this.progressData!.quizResults.filter(result => result.responseTime > 0);
    const avgTime = (timed.length > 0 ? totalTime / timed.length / 1000 : 0)
      .toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

    container.innerHTML = `
      <div class="progress-card stat">
        <span class="stat-label">${UI.currentStreakTitle}</span>
        <span class="stat-value">${streak} ${streak === 1 ? UI.daySingular : UI.dayPlural}</span>
      </div>
      <div class="progress-card stat">
        <span class="stat-label">${UI.totalStudyDaysTitle}</span>
        <span class="stat-value">${totalStudyDays}</span>
      </div>
      <div class="progress-card stat">
        <span class="stat-label">${UI.thisWeekTitle}</span>
        <span class="stat-value">${thisWeek} ${thisWeek === 1 ? UI.daySingular : UI.dayPlural}</span>
      </div>
      <div class="progress-card stat">
        <span class="stat-label">${UI.avgAnswerTimeTitle}</span>
        <span class="stat-value">${avgTime} s</span>
      </div>
    `;
  }

  private exportProgress(): void {
    const data = JSON.stringify(this.progressData, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `anatomie-fortschritt-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  private importProgress(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const raw: unknown = JSON.parse(reader.result as string);
        const imported = normalizeProgress(raw);
        if (!imported) {
          this.uiManager.showError(UI.invalidFileFormat);
          return;
        }
        // Fehlen Notizen/Lesezeichen in der Datei (ältere Exporte), bleiben die vorhandenen erhalten.
        this.progressData = mergeImportedProgress(this.progressData, imported, raw as Record<string, unknown>);
        await this.dataManager.saveProgress(this.progressData);
        this.updateStats();
        this.uiManager.showToast(UI.progressImportedToast, "success");
      } catch (error) {
        console.error("Failed to import progress:", error);
        this.uiManager.showError(UI.readFileError);
      }
    };
    reader.readAsText(file);
    (event.target as HTMLInputElement).value = "";
  }

  private confirmReset(): void {
    if (confirm(UI.confirmResetProgress)) {
      this.progressData = createEmptyProgress();
      this.dataManager.saveProgress(this.progressData!);
      this.updateStats();
    }
  }

  private cleanup(): void {
    const container = document.getElementById("canvas-container")!;
    container.innerHTML = "";
  }
}