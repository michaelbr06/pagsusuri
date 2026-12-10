import { DEFAULT_EXAM_ID, translations } from "./translations.js";

const application = Stimulus.Application.start();

application.register(
  "confession",
  class extends Stimulus.Controller {
    static targets = [
      "tabs",
      "container",
      "uiTitle",
      "submitBtn",
      "resetBtn",
      "checklistView",
      "summaryView",
      "summaryContent",
      "summaryTitle",
      "summarySubtitle",
      "footer",
      "confessionGuideView",
      "confessionGuideTitle",
      "confessionGuideContent",
      "confessionGuideBtn",
      "copyListBtn",
      "editListBtn",
      "copyGuideBtn",
      "backBtn",
      "menu",
    ];
    static values = { lang: String, activeTab: String };

    connect() {
      this.langValue = "en";
      this.activeTabValue = DEFAULT_EXAM_ID;
      this.selectionsByTab = {};
      this.render();
    }

    getLanguageData() {
      return translations[this.langValue] || translations.en;
    }

    getActiveExamination() {
      const data = this.getLanguageData();
      return (
        data.examinations.find((exam) => exam.id === this.activeTabValue) ||
        data.examinations[0]
      );
    }

    getSelectionsForTab(tabId) {
      return this.selectionsByTab[tabId] || {};
    }

    getSelectedCountForTab(tabId) {
      const tabSelections = this.getSelectionsForTab(tabId);
      return Object.values(tabSelections).filter(Boolean).length;
    }

    getSelectedItemsForActiveTab() {
      const activeExam = this.getActiveExamination();
      const activeSelections = this.getSelectionsForTab(activeExam.id);
      const selectedItems = [];

      activeExam.categories.forEach((category) => {
        category.items.forEach((item) => {
          if (activeSelections[item.id]) {
            selectedItems.push(item);
          }
        });
      });

      return selectedItems;
    }

    showToast(message) {
      const existing = document.querySelector(".toast");
      if (existing) existing.remove();
      const toast = document.createElement("div");
      toast.className = "toast";
      toast.textContent = message;
      document.body.appendChild(toast);
      setTimeout(() => {
        toast.classList.add("fade-out");
        setTimeout(() => toast.remove(), 300);
      }, 3000);
    }

    switchLanguage(event) {
      this.langValue = event.target.value;
      this.render();

      if (!this.summaryViewTarget.classList.contains("hidden")) {
        this.renderSummary();
      }

      if (!this.confessionGuideViewTarget.classList.contains("hidden")) {
        this.renderConfessionGuideContent();
      }
    }

    switchTab(event) {
      const nextTabId = event.currentTarget.dataset.tabId;
      if (!nextTabId || nextTabId === this.activeTabValue) {
        return;
      }

      this.activeTabValue = nextTabId;
      this.renderTabs();
      this.renderChecklist();
      window.scrollTo(0, 0);
    }

    toggleSin(event) {
      const itemId = event.target.dataset.id;
      const tabId = this.activeTabValue;
      const currentTabSelections = this.getSelectionsForTab(tabId);

      this.selectionsByTab[tabId] = {
        ...currentTabSelections,
        [itemId]: event.target.checked,
      };

      this.renderTabs();
    }

    render() {
      const { ui } = this.getLanguageData();
      this.uiTitleTarget.innerText = ui.title;
      this.submitBtnTarget.innerText = ui.prepareBtn;
      this.resetBtnTarget.innerText = ui.resetBtn;
      this.summaryTitleTarget.innerText = ui.summaryTitle;
      this.confessionGuideBtnTarget.innerText = ui.confessionGuideBtn;
      this.copyListBtnTarget.innerText = ui.copyListBtn;
      this.editListBtnTarget.innerText = ui.editListBtn;
      this.copyGuideBtnTarget.innerText = ui.copyGuideBtn;
      this.backBtnTarget.innerText = ui.backBtn;
      this.confessionGuideTitleTarget.innerText = ui.confessionGuideTitle;

      this.renderTabs();
      this.renderChecklist();
    }

    renderTabs() {
      const { examinations } = this.getLanguageData();

      this.tabsTarget.innerHTML = examinations
        .map((exam) => {
          const isActive = exam.id === this.activeTabValue;
          const selectedCount = this.getSelectedCountForTab(exam.id);
          const countBadge =
            selectedCount > 0
              ? `<span class="tab-count" aria-label="${selectedCount} selected">${selectedCount}</span>`
              : "";

          return `
            <button
              type="button"
              role="tab"
              id="tab-${exam.id}"
              class="tab-btn ${isActive ? "active" : ""}"
              aria-selected="${isActive ? "true" : "false"}"
              aria-controls="exam-panel"
              data-tab-id="${exam.id}"
              data-action="click->confession#switchTab"
            >
              <span>${exam.label}</span>
              ${countBadge}
            </button>
          `;
        })
        .join("");

      this.containerTarget.setAttribute(
        "aria-labelledby",
        `tab-${this.activeTabValue}`,
      );
    }

    renderChecklist() {
      const activeExam = this.getActiveExamination();
      const activeSelections = this.getSelectionsForTab(activeExam.id);

      this.containerTarget.innerHTML = activeExam.categories
        .map(
          (cat) => `
            <div class="category-section">
              <h3>${cat.header}</h3>
              ${cat.items
                .map(
                  (item) => `
                    ${item.section ? `<h4 class="subcategory-header">${item.section}</h4>` : ""}
                    <label class="sin-item">
                      <input
                        type="checkbox"
                        data-id="${item.id}"
                        data-action="change->confession#toggleSin"
                        ${activeSelections[item.id] ? "checked" : ""}
                      />
                      <span>${item.question}</span>
                    </label>
                  `,
                )
                .join("")}
            </div>
          `,
        )
        .join("");
    }

    renderSummary() {
      const activeExam = this.getActiveExamination();
      const selectedItems = this.getSelectedItemsForActiveTab();

      this.summarySubtitleTarget.innerText = activeExam.label;

      const listItemsHtml = selectedItems
        .map((item) => `<li>${item.text}</li>`)
        .join("");

      this.summaryContentTarget.innerHTML = `<ul>${listItemsHtml}</ul>`;
    }

    submit() {
      const { ui } = this.getLanguageData();
      const selectedItems = this.getSelectedItemsForActiveTab();

      if (selectedItems.length === 0) {
        return this.showToast(ui.selectAtLeastOne);
      }

      this.renderSummary();
      this.toggleView();
    }

    toggleView() {
      this.checklistViewTarget.classList.toggle("hidden");
      this.summaryViewTarget.classList.toggle("hidden");
      this.footerTarget.classList.toggle("hidden");
      window.scrollTo(0, 0);
    }

    refresh() {
      window.location.reload();
    }

    renderConfessionGuideContent() {
      const { ui } = this.getLanguageData();
      const selectedItems = this.getSelectedItemsForActiveTab();
      const sinsList = selectedItems
        .map((item) => `   - ${item.text}\n`)
        .join("");

      const guide = ui.confessionGuide.replace(
        "{{SINS_LIST}}",
        sinsList || "   (None)",
      );

      this.confessionGuideTitleTarget.innerText = ui.confessionGuideTitle;
      this.confessionGuideContentTarget.innerText = guide;
    }

    renderConfessionGuide() {
      this.renderConfessionGuideContent();
      this.summaryViewTarget.classList.add("hidden");
      this.confessionGuideViewTarget.classList.remove("hidden");
      window.scrollTo(0, 0);
    }

    copyText(text, successMessage) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          this.showToast(successMessage);
        })
        .catch(() => {
          const textarea = document.createElement("textarea");
          textarea.value = text;
          textarea.style.position = "fixed";
          textarea.style.opacity = "0";
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand("copy");
          document.body.removeChild(textarea);
          this.showToast(successMessage);
        });
    }

    copyGuide() {
      const text = this.confessionGuideContentTarget.innerText;
      const message = this.getLanguageData().ui.confessionGuideCopied;
      this.copyText(text, message);
    }

    backToSummary() {
      this.confessionGuideViewTarget.classList.add("hidden");
      this.summaryViewTarget.classList.remove("hidden");
      window.scrollTo(0, 0);
    }

    copyList() {
      const { ui } = this.getLanguageData();
      const activeExam = this.getActiveExamination();
      const selectedItems = this.getSelectedItemsForActiveTab();

      let text = `${ui.summaryTitle} (${activeExam.label})\n\n`;
      selectedItems.forEach((item) => {
        text += `- ${item.text}\n`;
      });

      this.copyText(text, ui.copyListCopied);
    }

    goHome(event) {
      if (event) event.preventDefault();
      this.checklistViewTarget.classList.remove("hidden");
      this.summaryViewTarget.classList.add("hidden");
      this.confessionGuideViewTarget.classList.add("hidden");
      this.footerTarget.classList.remove("hidden");
      window.scrollTo(0, 0);
    }

    toggleMenu() {
      this.menuTarget.classList.toggle("hidden");
    }
  },
);
