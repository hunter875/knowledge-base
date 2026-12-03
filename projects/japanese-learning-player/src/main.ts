import { Plugin } from "obsidian";
import { ProgressManager } from "./progress-store";
import {
  SESSION_PLAYER_VIEW_TYPE,
  SessionPlayerView,
} from "./session-player-view";

export default class JapaneseLearningPlugin extends Plugin {
  progress!: ProgressManager;

  async onload(): Promise<void> {
    const saved = await this.loadData();
    this.progress = new ProgressManager(saved);

    this.registerView(
      SESSION_PLAYER_VIEW_TYPE,
      (leaf) => new SessionPlayerView(leaf, this)
    );

    this.addRibbonIcon("book-open", "Japanese Learning Player", () => {
      void this.activateView();
    });

    this.addCommand({
      id: "open-japanese-learning-player",
      name: "Mở Japanese Learning Player (Tiếp tục / Chọn bài)",
      callback: () => {
        void this.activateView();
      },
    });
  }

  async persistProgress(): Promise<void> {
    await this.saveData(this.progress.data);
  }

  async activateView(): Promise<void> {
    const { workspace } = this.app;
    let leaf = workspace.getLeavesOfType(SESSION_PLAYER_VIEW_TYPE)[0];
    if (!leaf) {
      leaf = workspace.getLeaf(false);
      await leaf.setViewState({
        type: SESSION_PLAYER_VIEW_TYPE,
        active: true,
      });
    }
    workspace.revealLeaf(leaf);
  }

  onunload(): void {
    void this.persistProgress();
  }
}
