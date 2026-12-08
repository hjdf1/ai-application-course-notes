(() => {
  "use strict";

  const STORAGE_KEY = "ai-application-course-notes-v1";
  const ALLOWED_TAGS = ["DeepSeek", "GitHub", "Codex", "API", "其他"];

  const form = document.getElementById("note-form");
  const noteIdInput = document.getElementById("note-id");
  const titleInput = document.getElementById("note-title");
  const tagInput = document.getElementById("note-tag");
  const contentInput = document.getElementById("note-content");
  const notesList = document.getElementById("notes-list");
  const noteCount = document.getElementById("note-count");
  const emptyNotes = document.getElementById("empty-notes");
  const editorMode = document.getElementById("editor-mode");
  const saveButton = document.getElementById("save-note");
  const cancelButton = document.getElementById("cancel-edit");
  const saveHint = document.getElementById("save-hint");
  const exportButton = document.getElementById("export-notes");
  const importTrigger = document.getElementById("import-trigger");
  const importInput = document.getElementById("import-notes");
  const toast = document.getElementById("toast");
  const currentYear = document.getElementById("current-year");

  let notes = [];
  let editingId = null;
  let toastTimer = null;

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `note-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function getSeedNotes() {
    const now = Date.now();
    return [
      {
        id: makeId(),
        title: "DeepSeek 的两套接口路径",
        tag: "DeepSeek",
        content: "Codex 接入使用 wire_api = \"responses\"；直接调用 DeepSeek 使用 /chat/completions。名称不同，请求协议也不同，不能只替换网址。",
        updatedAt: new Date(now - 1000 * 60 * 16).toISOString()
      },
      {
        id: makeId(),
        title: "Windows 一键配置的三个菜单项",
        tag: "Codex",
        content: "1：deepseek-flash；2：deepseek-v4-pro；9：恢复原来的 Codex 配置。配置完成后要重启客户端。",
        updatedAt: new Date(now - 1000 * 60 * 12).toISOString()
      },
      {
        id: makeId(),
        title: "直接调用 API 要记住什么",
        tag: "API",
        content: "请求地址是 https://api.deepseek.com/chat/completions。使用 Bearer API Key，请求体至少需要 model 和 messages。示例从当前会话的环境变量读取密钥。",
        updatedAt: new Date(now - 1000 * 60 * 8).toISOString()
      },
      {
        id: makeId(),
        title: "GitHub 公开仓库给谁看",
        tag: "GitHub",
        content: "公开仓库允许任何人通过链接查看，但不会自动让所有人修改原仓库。需要直接协作时再添加协作者；没有写权限的人可以 Fork 后提交 Pull Request。",
        updatedAt: new Date(now - 1000 * 60 * 4).toISOString()
      }
    ];
  }

  function normalizeNote(value) {
    if (!value || typeof value !== "object") {
      return null;
    }

    const title = typeof value.title === "string" ? value.title.trim().slice(0, 80) : "";
    const content = typeof value.content === "string" ? value.content.trim().slice(0, 4000) : "";
    if (!title || !content) {
      return null;
    }

    return {
      id: typeof value.id === "string" && value.id ? value.id : makeId(),
      title,
      tag: ALLOWED_TAGS.includes(value.tag) ? value.tag : "其他",
      content,
      updatedAt: Number.isNaN(Date.parse(value.updatedAt))
        ? new Date().toISOString()
        : new Date(value.updatedAt).toISOString()
    };
  }

  function loadNotes() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return getSeedNotes();
      }

      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) {
        return getSeedNotes();
      }

      return parsed.map(normalizeNote).filter(Boolean);
    } catch (error) {
      showToast("无法读取浏览器中的旧笔记，已加载示例笔记。");
      return getSeedNotes();
    }
  }

  function persistNotes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
      return true;
    } catch (error) {
      showToast("浏览器不允许保存，当前修改只在本次打开期间有效。");
      return false;
    }
  }

  function formatTime(isoString) {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat("zh-CN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  }

  function showToast(message) {
    if (!toast) {
      return;
    }

    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  function createActionButton(label, className, action, noteId) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `note-action ${className || ""}`.trim();
    button.textContent = label;
    button.dataset.action = action;
    button.dataset.noteId = noteId;
    return button;
  }

  function createNoteCard(note) {
    const article = document.createElement("article");
    article.className = "note-card";
    article.dataset.tag = note.tag;
    article.dataset.noteId = note.id;

    const header = document.createElement("div");
    header.className = "note-card-header";

    const tag = document.createElement("span");
    tag.className = "note-tag";
    tag.textContent = note.tag;

    const time = document.createElement("time");
    time.className = "note-time";
    time.dateTime = note.updatedAt;
    time.textContent = formatTime(note.updatedAt);

    header.append(tag, time);

    const title = document.createElement("h3");
    title.textContent = note.title;

    const content = document.createElement("p");
    content.textContent = note.content;

    const actions = document.createElement("div");
    actions.className = "note-card-actions";
    actions.append(
      createActionButton("修改", "", "edit", note.id),
      createActionButton("删除", "note-action-delete", "delete", note.id)
    );

    article.append(header, title, content, actions);
    return article;
  }

  function renderNotes() {
    const sortedNotes = [...notes].sort(
      (left, right) => new Date(right.updatedAt) - new Date(left.updatedAt)
    );

    notesList.replaceChildren();
    noteCount.textContent = String(sortedNotes.length);
    emptyNotes.hidden = sortedNotes.length !== 0;
    notesList.hidden = sortedNotes.length === 0;

    sortedNotes.forEach((note) => {
      notesList.append(createNoteCard(note));
    });
  }

  function resetEditor(options = {}) {
    editingId = null;
    noteIdInput.value = "";
    form.reset();
    editorMode.textContent = "写一条新笔记";
    saveButton.textContent = "添加到笔记";
    cancelButton.hidden = true;

    if (options.focus) {
      titleInput.focus();
    }
  }

  function beginEdit(noteId) {
    const note = notes.find((item) => item.id === noteId);
    if (!note) {
      showToast("没有找到这条笔记，可能刚刚已被删除。");
      return;
    }

    editingId = note.id;
    noteIdInput.value = note.id;
    titleInput.value = note.title;
    tagInput.value = note.tag;
    contentInput.value = note.content;
    editorMode.textContent = "正在修改笔记";
    saveButton.textContent = "保存修改";
    cancelButton.hidden = false;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    form.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "center"
    });
    window.setTimeout(() => titleInput.focus(), reduceMotion ? 0 : 350);
  }

  function deleteNote(noteId) {
    const note = notes.find((item) => item.id === noteId);
    if (!note) {
      return;
    }

    const confirmed = window.confirm(`确定删除“${note.title}”吗？删除后无法恢复。`);
    if (!confirmed) {
      return;
    }

    notes = notes.filter((item) => item.id !== noteId);
    if (editingId === noteId) {
      resetEditor();
    }
    persistNotes();
    renderNotes();
    showToast("笔记已删除。");
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const content = contentInput.value.trim();
    const tag = ALLOWED_TAGS.includes(tagInput.value) ? tagInput.value : "其他";

    if (!title || !content) {
      showToast("标题和内容都不能为空。");
      (title ? contentInput : titleInput).focus();
      return;
    }

    if (editingId) {
      const index = notes.findIndex((item) => item.id === editingId);
      if (index >= 0) {
        notes[index] = {
          ...notes[index],
          title,
          tag,
          content,
          updatedAt: new Date().toISOString()
        };
      }
    } else {
      notes.push({
        id: makeId(),
        title,
        tag,
        content,
        updatedAt: new Date().toISOString()
      });
    }

    const didSave = persistNotes();
    resetEditor();
    renderNotes();
    showToast(didSave ? "笔记已保存。" : "笔记已更新，但未能永久保存。");
  });

  cancelButton.addEventListener("click", () => {
    resetEditor({ focus: true });
    showToast("已取消修改。");
  });

  notesList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
      return;
    }

    const noteId = button.dataset.noteId;
    if (button.dataset.action === "edit") {
      beginEdit(noteId);
    } else if (button.dataset.action === "delete") {
      deleteNote(noteId);
    }
  });

  function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  exportButton.addEventListener("click", () => {
    const now = new Date();
    const datePart = now.toISOString().slice(0, 10);
    const payload = {
      app: "人工智能应用课程笔记",
      version: 1,
      exportedAt: now.toISOString(),
      notes
    };
    downloadFile(
      JSON.stringify(payload, null, 2),
      `人工智能应用课程笔记-${datePart}.json`,
      "application/json;charset=utf-8"
    );
    showToast("备份文件已导出。");
  });

  importTrigger.addEventListener("click", () => importInput.click());

  importInput.addEventListener("change", async () => {
    const file = importInput.files && importInput.files[0];
    if (!file) {
      return;
    }

    try {
      const parsed = JSON.parse(await file.text());
      const incoming = Array.isArray(parsed) ? parsed : parsed.notes;
      if (!Array.isArray(incoming)) {
        throw new Error("备份文件中没有 notes 数组。");
      }

      const importedNotes = incoming.map(normalizeNote).filter(Boolean);
      if (importedNotes.length === 0) {
        throw new Error("备份文件中没有有效笔记。");
      }

      const confirmed = window.confirm(
        `将导入 ${importedNotes.length} 条笔记，并与当前笔记合并。相同 ID 的笔记以备份内容为准，是否继续？`
      );
      if (!confirmed) {
        return;
      }

      const merged = new Map(notes.map((note) => [note.id, note]));
      importedNotes.forEach((note) => merged.set(note.id, note));
      notes = Array.from(merged.values());
      persistNotes();
      renderNotes();
      showToast(`已导入 ${importedNotes.length} 条笔记。`);
    } catch (error) {
      showToast(error instanceof Error ? `导入失败：${error.message}` : "导入失败。");
    } finally {
      importInput.value = "";
    }
  });

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.append(helper);
    helper.select();
    const copied = document.execCommand("copy");
    helper.remove();
    if (!copied) {
      throw new Error("浏览器未允许复制。");
    }
  }

  document.querySelectorAll("[data-copy-target]").forEach((button) => {
    button.addEventListener("click", async () => {
      const target = document.getElementById(button.dataset.copyTarget);
      if (!target) {
        return;
      }

      try {
        await copyText(target.textContent.trim());
        const originalLabel = button.textContent;
        button.textContent = "已复制";
        showToast("命令已复制。");
        window.setTimeout(() => {
          button.textContent = originalLabel;
        }, 1600);
      } catch (error) {
        showToast("复制失败，请手动选择命令。");
      }
    });
  });

  currentYear.textContent = String(new Date().getFullYear());
  notes = loadNotes();
  persistNotes();
  renderNotes();
})();
