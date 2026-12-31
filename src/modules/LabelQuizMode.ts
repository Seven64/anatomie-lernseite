import { DataManager, isLearnableStructure } from "../utils/DataManager";
import { SettingsManager } from "../utils/SettingsManager";
import { Structure } from "../types";
import { PreviewViewer } from "../utils/PreviewViewer";
import { escapeHtml, fuzzyMatch, shuffle, structureBaseName } from "../utils/text";
import { renderBadge } from "../ui/icons";
import { UI } from "../i18n/de";

export class LabelQuizMode {
  private dataManager: DataManager;
  private settingsManager: SettingsManager;

  private currentStructure: Structure | null = null;
  private structures: Structure[] = [];
  private currentIndex: number = 0;
  private score: number = 0;
  private total: number = 0;
  private isActive: boolean = false;
  /** Zählt bei jeder Frage und beim Verlassen hoch; veraltete Ladevorgänge brechen damit ab. */
  private run = 0;
  private answered = false;
  private viewer: PreviewViewer | null = null;
  private nextTimer: ReturnType<typeof setTimeout> | null = null;
  private questionShownAt = 0;

  constructor(dataManager: DataManager, settingsManager: SettingsManager) {
    this.dataManager = dataManager;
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

  private initMode(): void {
    this.structures = this.dataManager.getAllStructures().filter(isLearnableStructure);
    shuffle(this.structures);
    this.currentIndex = 0;
    this.score = 0;
    this.total = 0;
    this.bindEvents();
    this.nextQuestion();
  }

  private bindEvents(): void {
    const container = document.getElementById("canvas-container")!;
    container.innerHTML = this.getQuizHTML();
    this.bindQuizEvents();
  }

  private getQuizHTML(): string {
    return `
      <div class="quiz-container">
        <div class="quiz-head">
          <h2 class="quiz-question" id="quiz-question" aria-live="polite">${UI.loadingQuestion}</h2>
          <div class="quiz-score">${UI.scoreLabel}<span id="quiz-score">0 / 0</span></div>
        </div>
        <div class="quiz-progress-bar"><div class="quiz-progress-fill" id="quiz-progress" style="width: 0%"></div></div>
        <div class="quiz-stage">
          <div class="canvas-container" id="label-quiz-canvas"></div>
          <div class="loading-overlay" id="quiz-loading" style="display: none;">
            <div class="loading-spinner"></div>
            <div class="loading-text">${UI.loadingModel}</div>
          </div>
          <div id="quiz-feedback" class="quiz-feedback" role="status" style="display: none;"></div>
        </div>
        <div class="quiz-answer-row">
          <input type="text" class="search-input" id="answer-input" placeholder="${UI.nameInputPlaceholder}" autocomplete="off" aria-label="${UI.answerLabel}">
          <button class="btn btn-primary" id="submit-answer">${UI.checkAnswerButton}</button>
          <button class="btn" id="skip-question">${UI.skipQuestionButton}</button>
        </div>
      </div>
    `;
  }

  private bindQuizEvents(): void {
    const input = document.getElementById("answer-input") as HTMLInputElement;
    input.addEventListener("keydown", (e: KeyboardEvent) => { if (e.key === "Enter") this.checkAnswer(); });
    document.getElementById("submit-answer")!.addEventListener("click", () => this.checkAnswer());
    document.getElementById("skip-question")!.addEventListener("click", () => this.nextQuestion());
  }

  private async nextQuestion(attempt = 0): Promise<void> {
    const run = ++this.run;
    if (this.nextTimer) clearTimeout(this.nextTimer);
    this.nextTimer = null;
    if (this.currentIndex >= this.structures.length) {
      shuffle(this.structures);
      this.currentIndex = 0;
    }

    this.currentStructure = this.structures[this.currentIndex++];
    this.answered = false;
    // Jede gestellte Frage zählt einmal, auch wenn sie vor dem Laden übersprungen wird.
    if (attempt === 0) this.total++;
    document.getElementById("quiz-question")!.textContent = UI.howIsMarkedStructure;
    (document.getElementById("answer-input") as HTMLInputElement).value = "";
    document.getElementById("quiz-feedback")!.style.display = "none";
    // Strukturen ohne Geometrie überspringen (begrenzt, um Endlosschleifen zu vermeiden).
    const loaded = await this.loadStructureModel(this.currentStructure);
    if (run !== this.run) return; // Modus verlassen oder nächste Frage bereits gestartet
    if (!loaded && attempt < 10) {
      return this.nextQuestion(attempt + 1);
    }
    this.questionShownAt = performance.now();
    this.updateProgress();
  }

  private async loadStructureModel(structure: Structure): Promise<boolean> {
    const loading = document.getElementById("quiz-loading")!;
    loading.style.display = "flex";
    const run = this.run;
    try {
      this.viewer ??= new PreviewViewer(document.getElementById("label-quiz-canvas")!);
      return await this.viewer.show(structure);
    } catch (error) {
      console.error("Failed to load quiz model:", error);
      const question = document.getElementById("quiz-question");
      if (question && this.currentStructure === structure) question.textContent = UI.modelLoadError;
      return true;
    } finally {
      if (run === this.run) loading.style.display = "none";
    }
  }

  /** Ergebnis im Lernfortschritt speichern (zählt wie „Wie heißt …?“). */
  private async recordResult(structure: Structure, correct: boolean): Promise<void> {
    const responseTime = Math.round(performance.now() - this.questionShownAt);
    try {
      await this.dataManager.updateProgress(progress => {
        progress.quizResults.push({ structureId: structure.id, mode: "identify", correct, timestamp: new Date().toISOString(), responseTime });
      });
    } catch (error) {
      console.error("Failed to save label quiz result:", error);
    }
  }

  private checkAnswer(): void {
    const structure = this.currentStructure;
    const input = document.getElementById("answer-input") as HTMLInputElement;
    if (!structure || this.answered || !input.value.trim()) return;

    const names = [structure.nameLatin, structure.nameEn, structure.nameDe].filter((name): name is string => Boolean(name));
    const isCorrect = fuzzyMatch(input.value, names.map(structureBaseName));
    this.answered = true;
    this.score += isCorrect ? 1 : 0;
    void this.recordResult(structure, isCorrect);
    this.showFeedback(isCorrect, this.settingsManager.getLabel(structure));
    this.updateProgress();
    if (this.nextTimer) clearTimeout(this.nextTimer);
    this.nextTimer = setTimeout(() => {
      this.nextTimer = null;
      if (this.isActive) void this.nextQuestion();
    }, 1500);
  }

  private showFeedback(correct: boolean, correctName: string): void {
    const feedback = document.getElementById("quiz-feedback")!;
    feedback.style.display = "flex";
    feedback.innerHTML = `
      <span class="${correct ? "feedback-correct" : "feedback-incorrect"}">${correct
        ? renderBadge("success", UI.correctFeedback) : renderBadge("error", UI.wrongFeedback)}</span>
      <span class="feedback-detail">${correct ? escapeHtml(correctName) : `${UI.correctAnswerPrefix} ${escapeHtml(correctName)}`}</span>
    `;
  }

  private updateProgress(): void {
    const fill = document.getElementById("quiz-progress")!;
    const scoreEl = document.getElementById("quiz-score")!;
    fill.style.width = `${(this.currentIndex / Math.max(this.structures.length, 1)) * 100}%`;
    scoreEl.textContent = `${this.score} / ${this.total}`;
  }

  private cleanup(): void {
    this.run++;
    if (this.nextTimer) clearTimeout(this.nextTimer);
    this.nextTimer = null;
    this.viewer?.dispose();
    this.viewer = null;
    document.getElementById("canvas-container")!.innerHTML = "";
  }
}