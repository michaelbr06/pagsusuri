import { translations } from "./translations.js";

const application = Stimulus.Application.start();

application.register(
  "confession",
  class extends Stimulus.Controller {
    static targets = [
      "container",
      "uiTitle",
      "submitBtn",
      "resetBtn",
      "checklistView",
      "summaryView",
      "summaryContent",
      "summaryTitle",
      "footer",
      "confessionGuideView",
      "confessionGuideTitle",
      "confessionGuideContent",
      "confessionGuideBtn",
      "copyListBtn",
      "menu",
    ];
    static values = { lang: String, selections: Object };

    connect() {
      this.selectionsValue = {};
      this.langValue = "en";
      this.render();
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
      const data = translations[this.langValue];
      if (!this.summaryViewTarget.classList.contains("hidden")) {
        this.confessionGuideBtnTarget.innerText = data.ui.confessionGuideBtn;
        this.copyListBtnTarget.innerText = data.ui.copyListBtn;
        this.renderSummary();
      }
      if (!this.confessionGuideViewTarget.classList.contains("hidden")) {
        this.confessionGuideBtnTarget.innerText = data.ui.confessionGuideBtn;
        this.confessionGuideTitleTarget.innerText =
          data.ui.confessionGuideTitle;
      }
    }

    renderSummary() {
      const data = translations[this.langValue];
      let listHtml = "<ul>";
      data.categories.forEach((cat) => {
        cat.items.forEach((item) => {
          if (this.selectionsValue[item.id]) {
            listHtml += `<li>${item.text}</li>`;
          }
        });
      });
      listHtml += "</ul>";
      this.summaryContentTarget.innerHTML = listHtml;
    }

    toggleSin(event) {
      const id = event.target.dataset.id;
      this.selectionsValue = {
        ...this.selectionsValue,
        [id]: event.target.checked,
      };
    }

    render() {
      const data = translations[this.langValue];
      this.uiTitleTarget.innerText = data.ui.title;
      this.submitBtnTarget.innerText = data.ui.prepareBtn;
      this.resetBtnTarget.innerText = data.ui.resetBtn;
      this.summaryTitleTarget.innerText = data.ui.summaryTitle;

      this.containerTarget.innerHTML = data.categories
        .map(
          (cat) => `
                    <div class="category-section">
                        <h3>${cat.header}</h3>
                        ${cat.items
                          .map(
                            (item) => `
                            <label class="sin-item">
                                <input type="checkbox" data-id="${item.id}" 
                                       data-action="change->confession#toggleSin"
                                       ${this.selectionsValue[item.id] ? "checked" : ""}>
                                <span>${item.text}</span>
                            </label>
                        `,
                          )
                          .join("")}
                    </div>
                `,
        )
        .join("");
    }

    submit() {
      let count = 0;
      const data = translations[this.langValue];
      data.categories.forEach((cat) => {
        cat.items.forEach((item) => {
          if (this.selectionsValue[item.id]) {
            count++;
          }
        });
      });

      if (count === 0) return this.showToast("Select at least one first.");

      this.confessionGuideBtnTarget.innerText = data.ui.confessionGuideBtn;
      this.copyListBtnTarget.innerText = data.ui.copyListBtn;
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

    renderConfessionGuide() {
      const data = translations[this.langValue];
      const ui = data.ui;

      let sinsList = "";
      data.categories.forEach((cat) => {
        cat.items.forEach((item) => {
          if (this.selectionsValue[item.id]) {
            sinsList += `   - ${item.text}\n`;
          }
        });
      });

      const guide = ui.confessionGuide.replace(
        "{{SINS_LIST}}",
        sinsList || "   (None)",
      );

      this.confessionGuideTitleTarget.innerText = ui.confessionGuideTitle;
      this.confessionGuideContentTarget.innerText = guide;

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
      const message = translations[this.langValue].ui.confessionGuideCopied;
      this.copyText(text, message);
    }

    backToSummary() {
      this.confessionGuideViewTarget.classList.add("hidden");
      this.summaryViewTarget.classList.remove("hidden");
      window.scrollTo(0, 0);
    }

    copyList() {
      const data = translations[this.langValue];
      let text = `${data.ui.summaryTitle}\n\n`;
      data.categories.forEach((cat) => {
        cat.items.forEach((item) => {
          if (this.selectionsValue[item.id]) {
            text += `- ${item.text}\n`;
          }
        });
      });
      this.copyText(text, data.ui.copyListCopied);
    }

    goHome() {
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
