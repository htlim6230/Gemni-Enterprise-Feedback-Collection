/* =====================================================================
   Gemini Enterprise Hub - app.js
   Sections: Data, Utilities, Navigation, Tag Selector, Forms, Forum,
             Dashboard, Bootstrap
   No build step. No network calls. All data is in-memory and resets
   on every page reload (Requirement 13.1, 13.6).
   ===================================================================== */

(function () {
  "use strict";

  /* =====================================================================
     SECTION: DATA (Mock_Data_Store)
     ===================================================================== */

  function daysAgo(n, hour) {
    const d = new Date();
    d.setHours(hour != null ? hour : 12, 0, 0, 0);
    d.setDate(d.getDate() - n);
    return d;
  }

  const MockDataStore = {
    threads: [
      {
        id: "thread-1",
        title: "Tips for summarising long email threads",
        author: "Priya Natarajan",
        department: "Marketing",
        content: "I've been using Gemini to summarise long client email threads before our weekly sync. It saves me at least 30 minutes a week. Does anyone have a good prompt template for extracting action items specifically?",
        createdAt: daysAgo(0, 9).getTime(),
        expanded: false,
        replies: [
          { name: "Dev Chen", department: "Sales", content: "Yes! I ask it to list 'Action Items' and 'Owners' as two separate bullet lists at the end of the summary." }
        ]
      },
      {
        id: "thread-2",
        title: "Anyone else seeing hallucinated numbers in financial summaries?",
        author: "Marcus Lee",
        department: "Finance",
        content: "When I ask Gemini to summarise a quarterly report, it occasionally invents a percentage that isn't in the source doc. I've started asking it to quote the exact sentence it pulled numbers from, which helps me catch it.",
        createdAt: daysAgo(1, 14).getTime(),
        expanded: false,
        replies: []
      },
      {
        id: "thread-3",
        title: "Excel formula generation is a huge time saver",
        author: "Aisha Osman",
        department: "Operations",
        content: "Describing what I want in plain English and having Gemini write the nested IF/VLOOKUP formula has cut my spreadsheet work in half this month.",
        createdAt: daysAgo(2, 11).getTime(),
        expanded: false,
        replies: [
          { name: "Tom Baker", department: "Operations", content: "Same here, especially for cleaning up messy pivot tables." },
          { name: "Priya Natarajan", department: "Marketing", content: "Do you have any examples you could share in a follow-up post?" }
        ]
      },
      {
        id: "thread-4",
        title: "Best practices for drafting customer emails",
        author: "Diego Fernandez",
        department: "Customer Support",
        content: "Curious how others are prompting Gemini for customer-facing emails so the tone stays consistent with our brand voice guidelines. I've had mixed results with short prompts.",
        createdAt: daysAgo(3, 16).getTime(),
        expanded: false,
        replies: []
      },
      {
        id: "thread-5",
        title: "Analytics dashboards - natural language queries",
        author: "Ken Watanabe",
        department: "Data & Analytics",
        content: "Has anyone tried asking Gemini to generate a data analysis plan before jumping into the dashboard? It's been useful for scoping ad-hoc requests from stakeholders quickly and avoiding rework.",
        createdAt: daysAgo(4, 10).getTime(),
        expanded: false,
        replies: [
          { name: "Marcus Lee", department: "Finance", content: "We do this for budget variance requests, works well." }
        ]
      },
      {
        id: "thread-6",
        title: "Onboarding checklist for new team members",
        author: "Sara Included",
        department: null,
        content: "Putting together a short onboarding checklist for how to responsibly use Gemini Enterprise. Would love feedback from anyone who has already rolled this out to their team.",
        createdAt: daysAgo(6, 13).getTime(),
        expanded: false,
        replies: []
      }
    ],

    submissions: [
      { type: "Idea", name: "Priya Natarajan", department: "Marketing", details: "Auto-generate weekly campaign performance summaries.", email: null, tags: ["Analytics", "Summarisation"], date: daysAgo(0, 9) },
      { type: "Issue", name: "Marcus Lee", department: "Finance", details: "Hallucinated percentages appear in quarterly report summaries.", email: "marcus.lee@example.com", tags: ["Hallucinations"], date: daysAgo(0, 15) },
      { type: "Idea", name: "Aisha Osman", department: "Operations", details: "Natural language to Excel formula generator for reporting templates.", email: null, tags: ["Excel"], date: daysAgo(1, 10) },
      { type: "Issue", name: "Diego Fernandez", department: "Customer Support", details: "Email drafts occasionally omit required legal disclaimer text.", email: "diego.f@example.com", tags: ["Email", "Missing data"], date: daysAgo(1, 17) },
      { type: "Idea", name: "Ken Watanabe", department: "Data & Analytics", details: "Natural-language query builder for the analytics dashboard.", email: null, tags: ["Analytics"], date: daysAgo(2, 11) },
      { type: "Idea", name: "Tom Baker", department: "Operations", details: "Bulk summarisation of vendor contracts into a comparison table.", email: null, tags: ["Summarisation", "Excel"], date: daysAgo(2, 14) },
      { type: "Issue", name: "Sara Included", department: "People Ops", details: "Uploaded screenshot attachments fail silently with no error message.", email: "sara.i@example.com", tags: [], date: daysAgo(3, 9) },
      { type: "Idea", name: "Dev Chen", department: "Sales", details: "Draft first-pass proposal emails from a deal summary.", email: null, tags: ["Email", "Summarisation"], date: daysAgo(3, 16) },
      { type: "Issue", name: "Ken Watanabe", department: "Data & Analytics", details: "Chart export loses tag labels when downloaded as CSV.", email: "ken.w@example.com", tags: ["Analytics", "Missing data"], date: daysAgo(4, 12) },
      { type: "Idea", name: "Marcus Lee", department: "Finance", details: "Automated variance-explanation notes attached to budget reports.", email: null, tags: ["Analytics", "Excel"], date: daysAgo(5, 10) },
      { type: "Issue", name: "Aisha Osman", department: "Operations", details: "Formula generator suggests functions unsupported in Excel 2016.", email: "aisha.o@example.com", tags: ["Excel"], date: daysAgo(6, 13) },
      { type: "Idea", name: "Diego Fernandez", department: "Customer Support", details: "Suggested-reply templates tuned to customer sentiment.", email: null, tags: ["Email"], date: daysAgo(7, 9) },
      { type: "Issue", name: "Priya Natarajan", department: "Marketing", details: "Summaries of long PDFs sometimes truncate the final section.", email: "priya.n@example.com", tags: ["Summarisation", "Missing data"], date: daysAgo(8, 15) }
    ],

    tagFrequencies: [
      { tag: "Analytics", count: 34 },
      { tag: "Summarisation", count: 29 },
      { tag: "Excel", count: 25 },
      { tag: "Email", count: 22 },
      { tag: "Missing data", count: 14 },
      { tag: "Hallucinations", count: 11 },
      { tag: "Reporting", count: 8 },
      { tag: "Automation", count: 6 },
      { tag: "Onboarding", count: 4 },
      { tag: "Integrations", count: 3 },
      { tag: "Security", count: 2 }
    ],

    wordFrequencies: [
      { term: "summarise", frequency: 48 },
      { term: "analytics", frequency: 44 },
      { term: "dashboard", frequency: 39 },
      { term: "formula", frequency: 36 },
      { term: "email", frequency: 34 },
      { term: "report", frequency: 33 },
      { term: "excel", frequency: 30 },
      { term: "template", frequency: 27 },
      { term: "customer", frequency: 25 },
      { term: "budget", frequency: 22 },
      { term: "hallucination", frequency: 20 },
      { term: "vendor", frequency: 18 },
      { term: "onboarding", frequency: 16 },
      { term: "proposal", frequency: 15 },
      { term: "attachment", frequency: 13 },
      { term: "sentiment", frequency: 12 },
      { term: "chart", frequency: 11 },
      { term: "csv", frequency: 9 },
      { term: "disclaimer", frequency: 8 },
      { term: "pivot", frequency: 6 }
    ],

    metrics: { totalIdeas: 42, totalIssues: 17 },

    getMetric(key) {
      const v = this.metrics[key];
      return (Number.isInteger(v) && v >= 0 && v <= 999999) ? v : 0;
    },

    recordSubmission(sub) {
      this.submissions.unshift(sub);
      if (sub.type === "Idea") {
        this.metrics.totalIdeas = this.getMetric("totalIdeas") + 1;
      } else if (sub.type === "Issue") {
        this.metrics.totalIssues = this.getMetric("totalIssues") + 1;
      }
      (sub.tags || []).forEach((tag) => {
        const existing = this.tagFrequencies.find((t) => t.tag === tag);
        if (existing) {
          existing.count += 1;
        } else {
          this.tagFrequencies.push({ tag: tag, count: 1 });
        }
      });
    },

    addThread(thread) {
      this.threads.unshift(thread);
    }
  };

  /* =====================================================================
     SECTION: UTILITIES (pure, standalone, testable functions)
     ===================================================================== */

  function truncate(text, maxLength, ellipsis) {
    const ell = ellipsis === undefined ? "\u2026" : ellipsis;
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + ell;
  }

  function formatDate(date) {
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const yyyy = date.getFullYear();
    return mm + "/" + dd + "/" + yyyy;
  }

  function scaleFontSize(freq, minFreq, maxFreq, minPx, maxPx) {
    const lo = minPx === undefined ? 12 : minPx;
    const hi = maxPx === undefined ? 48 : maxPx;
    if (maxFreq === minFreq) return (lo + hi) / 2;
    const ratio = (freq - minFreq) / (maxFreq - minFreq);
    return lo + ratio * (hi - lo);
  }

  function computeTopTags(tagFrequencies, limit) {
    const lim = limit === undefined ? 10 : limit;
    return [...tagFrequencies].sort((a, b) => b.count - a.count).slice(0, lim);
  }

  function getRecentSubmissions(submissions, limit) {
    const lim = limit === undefined ? 10 : limit;
    return [...submissions].sort((a, b) => b.date - a.date).slice(0, lim);
  }

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function isNonEmpty(value) {
    return typeof value === "string" && value.length > 0;
  }

  function isNonWhitespace(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* Ripple effect helper (Requirement 3.5) */
  function attachRipple(el) {
    el.classList.add("ripple-host");
    el.addEventListener("click", function (evt) {
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      const rect = el.getBoundingClientRect();
      ripple.style.left = (evt.clientX - rect.left) + "px";
      ripple.style.top = (evt.clientY - rect.top) + "px";
      el.appendChild(ripple);
      ripple.addEventListener("animationend", function () {
        ripple.remove();
      });
    });
  }

  function attachRippleToAll(selector) {
    document.querySelectorAll(selector).forEach(attachRipple);
  }

  /* =====================================================================
     SECTION: NAVIGATION (Navigation_Controller)
     ===================================================================== */

  const VIEWS = ["home", "ideas", "issues", "forum", "dashboard"];

  const NavigationController = {
    activeView: "home",

    _onEnterHooks: {},

    registerOnEnter(viewId, fn) {
      this._onEnterHooks[viewId] = fn;
    },

    goTo(viewId) {
      if (VIEWS.indexOf(viewId) === -1) return;

      const currentEl = document.querySelector('[data-view="' + this.activeView + '"]');
      const nextEl = document.querySelector('[data-view="' + viewId + '"]');
      if (currentEl) currentEl.classList.remove("view--active");
      if (nextEl) nextEl.classList.add("view--active");

      this.activeView = viewId;

      const backBtn = document.getElementById("back-to-home-btn");
      if (backBtn) {
        backBtn.hidden = (viewId === "home");
      }

      if (typeof this._onEnterHooks[viewId] === "function") {
        this._onEnterHooks[viewId]();
      }
    },

    goHome() {
      this.goTo("home");
    }
  };

  /* =====================================================================
     SECTION: TAG SELECTOR (shared factory)
     ===================================================================== */

  function createTagSelector(options) {
    const predefinedTags = options.predefinedTags || [];
    const maxTags = options.maxTags === undefined ? 10 : options.maxTags;
    const maxCustomTagLength = options.maxCustomTagLength === undefined ? 30 : options.maxCustomTagLength;
    let selected = [];

    return {
      predefinedTags: predefinedTags,
      maxTags: maxTags,
      maxCustomTagLength: maxCustomTagLength,

      getSelected() {
        return [...selected];
      },

      addPredefined(tag) {
        if (selected.indexOf(tag) !== -1) return { ok: false, reason: "already selected" };
        if (selected.length >= maxTags) return { ok: false, reason: "maximum of " + maxTags + " tags reached" };
        selected.push(tag);
        return { ok: true };
      },

      addCustom(rawValue) {
        const trimmed = (rawValue || "").trim();
        if (trimmed.length === 0) {
          return { ok: false, reason: "Tag cannot be empty or whitespace only." };
        }
        if (trimmed.length > maxCustomTagLength) {
          return { ok: false, reason: "Tag must be " + maxCustomTagLength + " characters or fewer." };
        }
        if (selected.indexOf(trimmed) !== -1) {
          return { ok: false, reason: "That tag has already been added." };
        }
        if (selected.length >= maxTags) {
          return { ok: false, reason: "Maximum of " + maxTags + " tags reached." };
        }
        selected.push(trimmed);
        return { ok: true };
      },

      remove(tag) {
        selected = selected.filter((t) => t !== tag);
      },

      reset() {
        selected = [];
      }
    };
  }

  /* =====================================================================
     SECTION: TAG SELECTOR RENDERING (shared DOM binding helper)
     ===================================================================== */

  function renderTagSelector(tagSelector, els) {
    els.pillsContainer.innerHTML = "";
    tagSelector.predefinedTags.forEach((tag) => {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "tag-pill" + (tagSelector.getSelected().indexOf(tag) !== -1 ? " is-selected" : "");
      pill.textContent = tag;
      pill.addEventListener("click", () => {
        tagSelector.addPredefined(tag);
        renderTagSelector(tagSelector, els);
      });
      attachRipple(pill);
      els.pillsContainer.appendChild(pill);
    });

    els.chipsContainer.innerHTML = "";
    tagSelector.getSelected().forEach((tag) => {
      const chip = document.createElement("span");
      chip.className = "tag-chip";
      const label = document.createElement("span");
      label.textContent = tag;
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "tag-chip__remove";
      removeBtn.setAttribute("aria-label", "Remove tag " + tag);
      removeBtn.textContent = "\u00D7";
      removeBtn.addEventListener("click", () => {
        tagSelector.remove(tag);
        renderTagSelector(tagSelector, els);
      });
      chip.appendChild(label);
      chip.appendChild(removeBtn);
      els.chipsContainer.appendChild(chip);
    });
  }

  function wireTagSelectorControls(tagSelector, els) {
    els.addBtn.addEventListener("click", () => {
      const result = tagSelector.addCustom(els.customInput.value);
      if (result.ok) {
        els.customInput.value = "";
        els.errorEl.hidden = true;
        renderTagSelector(tagSelector, els);
      } else {
        els.errorEl.textContent = result.reason;
        els.errorEl.hidden = false;
      }
    });
    attachRipple(els.addBtn);
    renderTagSelector(tagSelector, els);
  }

  /* =====================================================================
     SECTION: FORMS - Submission_Handler
     ===================================================================== */

  const SubmissionHandler = {
    submitIdea(payload) {
      console.log("[Gemini Enterprise Hub] Idea submission:", payload);
      MockDataStore.recordSubmission({
        type: "Idea",
        name: payload.name,
        department: payload.department,
        details: payload.details,
        email: null,
        tags: payload.tags,
        date: new Date()
      });
      return { confirmed: true };
    },
    submitIssue(payload) {
      console.log("[Gemini Enterprise Hub] Issue submission:", payload);
      MockDataStore.recordSubmission({
        type: "Issue",
        name: payload.name,
        department: payload.department,
        details: payload.description,
        email: payload.email,
        tags: payload.tags,
        date: new Date()
      });
      return { confirmed: true };
    }
  };

  /* =====================================================================
     SECTION: FORMS - Idea_Submission_Form
     ===================================================================== */

  const IDEA_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif"];
  const IDEA_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

  function validateIdeaImage(file) {
    if (IDEA_IMAGE_TYPES.indexOf(file.type) === -1) {
      return { ok: false, reason: "Only JPEG, PNG, and GIF files are supported." };
    }
    if (file.size > IDEA_IMAGE_MAX_BYTES) {
      return { ok: false, reason: "File exceeds the maximum size of 5MB." };
    }
    return { ok: true };
  }

  function validateIdeaForm(state) {
    const missing = [];
    if (!isNonEmpty(state.name)) missing.push("Name");
    if (!isNonEmpty(state.department)) missing.push("Department/Team Name");
    if (!isNonEmpty(state.details)) missing.push("Submission Details");
    return { valid: missing.length === 0, missing: missing };
  }

  function initIdeaForm() {
    const form = document.getElementById("idea-form");
    const nameEl = document.getElementById("idea-name");
    const deptEl = document.getElementById("idea-department");
    const detailsEl = document.getElementById("idea-details");
    const imageEl = document.getElementById("idea-image");
    const imageErrorEl = document.getElementById("idea-image-error");
    const imagePreviewEl = document.getElementById("idea-image-preview");
    const formErrorEl = document.getElementById("idea-form-error");
    const bannerEl = document.getElementById("idea-form-banner");

    let acceptedImage = null;

    const tagSelector = createTagSelector({
      predefinedTags: ["Analytics", "Summarisation", "Excel", "Email"],
      maxTags: 10,
      maxCustomTagLength: 30
    });

    wireTagSelectorControls(tagSelector, {
      pillsContainer: document.getElementById("idea-tag-pills"),
      chipsContainer: document.getElementById("idea-tag-chips"),
      customInput: document.getElementById("idea-custom-tag"),
      addBtn: document.getElementById("idea-add-tag-btn"),
      errorEl: document.getElementById("idea-tag-error")
    });

    imageEl.addEventListener("change", () => {
      const file = imageEl.files && imageEl.files[0];
      if (!file) return;
      const result = validateIdeaImage(file);
      if (!result.ok) {
        imageErrorEl.textContent = result.reason;
        imageErrorEl.hidden = false;
        imageEl.value = "";
        return;
      }
      imageErrorEl.hidden = true;
      acceptedImage = file;
      imagePreviewEl.textContent = "Attached: " + file.name;
      imagePreviewEl.hidden = false;
    });

    function resetForm() {
      form.reset();
      acceptedImage = null;
      imagePreviewEl.hidden = true;
      imagePreviewEl.textContent = "";
      imageErrorEl.hidden = true;
      formErrorEl.hidden = true;
      tagSelector.reset();
      renderTagSelector(tagSelector, {
        pillsContainer: document.getElementById("idea-tag-pills"),
        chipsContainer: document.getElementById("idea-tag-chips")
      });
    }

    form.addEventListener("submit", (evt) => {
      evt.preventDefault();
      const state = {
        name: nameEl.value,
        department: deptEl.value,
        details: detailsEl.value
      };
      const result = validateIdeaForm(state);
      if (!result.valid) {
        formErrorEl.textContent = "Please fill in the required field(s): " + result.missing.join(", ") + ".";
        formErrorEl.hidden = false;
        bannerEl.hidden = true;
        return;
      }
      formErrorEl.hidden = true;
      SubmissionHandler.submitIdea({
        name: state.name,
        department: state.department,
        details: state.details,
        tags: tagSelector.getSelected(),
        image: acceptedImage ? acceptedImage.name : null
      });
      bannerEl.textContent = "Thank you! Your idea submission was received.";
      bannerEl.hidden = false;
      resetForm();
    });
  }

  /* =====================================================================
     SECTION: FORMS - Issue_Report_Form
     ===================================================================== */

  const ISSUE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  const ISSUE_IMAGE_MAX_BYTES = 10 * 1024 * 1024;

  function validateIssueImage(file) {
    if (ISSUE_IMAGE_TYPES.indexOf(file.type) === -1) {
      return { ok: false, reason: "That file type is not supported. Please use JPEG, PNG, GIF, or WEBP." };
    }
    if (file.size > ISSUE_IMAGE_MAX_BYTES) {
      return { ok: false, reason: "The file exceeds the maximum allowed size of 10MB." };
    }
    return { ok: true };
  }

  function validateIssueForm(state) {
    const invalid = [];
    if (!isNonWhitespace(state.name)) invalid.push("Name");
    if (!isNonWhitespace(state.email) || !EMAIL_PATTERN.test(state.email.trim())) invalid.push("Email");
    if (!isNonWhitespace(state.department)) invalid.push("Department/Team Name");
    if (!isNonWhitespace(state.description)) invalid.push("Issue Description");
    return { valid: invalid.length === 0, invalid: invalid };
  }

  function initIssueForm() {
    const form = document.getElementById("issue-form");
    const nameEl = document.getElementById("issue-name");
    const emailEl = document.getElementById("issue-email");
    const deptEl = document.getElementById("issue-department");
    const descEl = document.getElementById("issue-description");
    const imageEl = document.getElementById("issue-image");
    const imageErrorEl = document.getElementById("issue-image-error");
    const imagePreviewEl = document.getElementById("issue-image-preview");
    const formErrorEl = document.getElementById("issue-form-error");
    const bannerEl = document.getElementById("issue-form-banner");

    let acceptedImage = null;

    const tagSelector = createTagSelector({
      predefinedTags: ["Missing data", "Hallucinations", "Email"],
      maxTags: 10,
      maxCustomTagLength: 30
    });

    wireTagSelectorControls(tagSelector, {
      pillsContainer: document.getElementById("issue-tag-pills"),
      chipsContainer: document.getElementById("issue-tag-chips"),
      customInput: document.getElementById("issue-custom-tag"),
      addBtn: document.getElementById("issue-add-tag-btn"),
      errorEl: document.getElementById("issue-tag-error")
    });

    imageEl.addEventListener("change", () => {
      const file = imageEl.files && imageEl.files[0];
      if (!file) return;
      const result = validateIssueImage(file);
      if (!result.ok) {
        imageErrorEl.textContent = result.reason;
        imageErrorEl.hidden = false;
        imageEl.value = "";
        acceptedImage = null;
        imagePreviewEl.hidden = true;
        return;
      }
      imageErrorEl.hidden = true;
      acceptedImage = file;
      imagePreviewEl.textContent = "Attached: " + file.name;
      imagePreviewEl.hidden = false;
    });

    function resetForm() {
      form.reset();
      acceptedImage = null;
      imagePreviewEl.hidden = true;
      imagePreviewEl.textContent = "";
      imageErrorEl.hidden = true;
      formErrorEl.hidden = true;
      tagSelector.reset();
      renderTagSelector(tagSelector, {
        pillsContainer: document.getElementById("issue-tag-pills"),
        chipsContainer: document.getElementById("issue-tag-chips")
      });
    }

    form.addEventListener("submit", (evt) => {
      evt.preventDefault();
      const state = {
        name: nameEl.value,
        email: emailEl.value,
        department: deptEl.value,
        description: descEl.value
      };
      const result = validateIssueForm(state);
      if (!result.valid) {
        formErrorEl.textContent = "Please correct the following field(s): " + result.invalid.join(", ") + ".";
        formErrorEl.hidden = false;
        bannerEl.hidden = true;
        return;
      }
      formErrorEl.hidden = true;
      SubmissionHandler.submitIssue({
        name: state.name,
        email: state.email,
        department: state.department,
        description: state.description,
        tags: tagSelector.getSelected(),
        image: acceptedImage ? acceptedImage.name : null
      });
      bannerEl.textContent = "Thank you! Your issue report was received.";
      bannerEl.hidden = false;
      resetForm();
    });
  }

  /* =====================================================================
     SECTION: FORUM (Community_Forum_Section)
     ===================================================================== */

  let threadIdCounter = MockDataStore.threads.length + 1;

  function validateNewThread(state) {
    const missing = [];
    if (!isNonWhitespace(state.name)) missing.push("Name");
    if (!isNonWhitespace(state.title)) missing.push("Discussion Title");
    if (!isNonWhitespace(state.content)) missing.push("Content");
    return { valid: missing.length === 0, missing: missing };
  }

  function createThread(state) {
    const thread = {
      id: "thread-new-" + (threadIdCounter++),
      title: state.title,
      author: state.name,
      department: isNonWhitespace(state.department) ? state.department.trim() : null,
      content: state.content,
      createdAt: Date.now(),
      expanded: false,
      replies: []
    };
    MockDataStore.addThread(thread);
    return thread;
  }

  function validateReply(state) {
    const missing = [];
    if (!isNonWhitespace(state.name)) missing.push("Name");
    if (!isNonWhitespace(state.content)) missing.push("Reply Content");
    return { valid: missing.length === 0, missing: missing };
  }

  function addReply(threadId, state) {
    const thread = MockDataStore.threads.find((t) => t.id === threadId);
    if (!thread) return null;
    const reply = {
      name: state.name,
      department: state.department || "",
      content: state.content
    };
    thread.replies.push(reply);
    return reply;
  }

  function toggleExpand(threadId) {
    const thread = MockDataStore.threads.find((t) => t.id === threadId);
    if (!thread) return;
    thread.expanded = !thread.expanded;
  }

  function renderThreadFeed() {
    const feedEl = document.getElementById("thread-feed");
    feedEl.innerHTML = "";

    const sorted = [...MockDataStore.threads].sort((a, b) => b.createdAt - a.createdAt);

    if (sorted.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No discussions are available yet. Be the first to post!";
      feedEl.appendChild(empty);
      return;
    }

    sorted.forEach((thread) => {
      const card = document.createElement("div");
      card.className = "thread-card surface";

      const titleEl = document.createElement("div");
      titleEl.className = "thread-card__title";
      titleEl.textContent = thread.title;

      const metaEl = document.createElement("div");
      metaEl.className = "thread-card__meta";
      const deptLabel = thread.department ? thread.department : "No department specified";
      metaEl.textContent = thread.author + " \u2022 " + deptLabel;

      const previewEl = document.createElement("div");
      previewEl.className = "thread-card__preview";
      previewEl.textContent = truncate(thread.content, 150);

      card.appendChild(titleEl);
      card.appendChild(metaEl);
      card.appendChild(previewEl);

      card.addEventListener("click", (evt) => {
        if (evt.target.closest(".reply-panel")) return;
        toggleExpand(thread.id);
        renderThreadFeed();
      });

      if (thread.expanded) {
        const panel = document.createElement("div");
        panel.className = "reply-panel";

        const replyList = document.createElement("div");
        replyList.className = "reply-list";
        if (thread.replies.length === 0) {
          const noReplies = document.createElement("div");
          noReplies.className = "empty-state";
          noReplies.textContent = "No replies yet.";
          replyList.appendChild(noReplies);
        } else {
          thread.replies.forEach((reply) => {
            const item = document.createElement("div");
            item.className = "reply-item";
            const meta = document.createElement("div");
            meta.className = "reply-item__meta";
            meta.textContent = reply.name + (reply.department ? " \u2022 " + reply.department : "");
            const content = document.createElement("div");
            content.textContent = reply.content;
            item.appendChild(meta);
            item.appendChild(content);
            replyList.appendChild(item);
          });
        }
        panel.appendChild(replyList);

        const errorEl = document.createElement("div");
        errorEl.className = "form-error";
        errorEl.hidden = true;
        panel.appendChild(errorEl);

        const replyForm = document.createElement("form");
        replyForm.noValidate = true;

        const nameField = document.createElement("div");
        nameField.className = "form-field";
        const nameLabel = document.createElement("label");
        nameLabel.textContent = "Name";
        const nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.maxLength = 100;
        nameField.appendChild(nameLabel);
        nameField.appendChild(nameInput);

        const deptField = document.createElement("div");
        deptField.className = "form-field";
        const deptLabelEl = document.createElement("label");
        deptLabelEl.textContent = "Department";
        const deptInput = document.createElement("input");
        deptInput.type = "text";
        deptInput.maxLength = 100;
        deptField.appendChild(deptLabelEl);
        deptField.appendChild(deptInput);

        const contentField = document.createElement("div");
        contentField.className = "form-field";
        const contentLabel = document.createElement("label");
        contentLabel.textContent = "Reply Content";
        const contentInput = document.createElement("textarea");
        contentInput.maxLength = 2000;
        contentInput.rows = 2;
        contentField.appendChild(contentLabel);
        contentField.appendChild(contentInput);

        const submitBtn = document.createElement("button");
        submitBtn.type = "submit";
        submitBtn.className = "btn btn--secondary";
        submitBtn.textContent = "Reply";

        replyForm.appendChild(nameField);
        replyForm.appendChild(deptField);
        replyForm.appendChild(contentField);
        replyForm.appendChild(submitBtn);

        replyForm.addEventListener("click", (evt) => evt.stopPropagation());
        replyForm.addEventListener("submit", (evt) => {
          evt.preventDefault();
          evt.stopPropagation();
          const state = {
            name: nameInput.value,
            department: deptInput.value,
            content: contentInput.value
          };
          const result = validateReply(state);
          if (!result.valid) {
            errorEl.textContent = "Please fill in the required field(s): " + result.missing.join(", ") + ".";
            errorEl.hidden = false;
            return;
          }
          addReply(thread.id, state);
          renderThreadFeed();
        });

        panel.appendChild(replyForm);
        card.appendChild(panel);
      }

      feedEl.appendChild(card);
      attachRipple(card);
    });
  }

  function initForum() {
    const form = document.getElementById("new-thread-form");
    const nameEl = document.getElementById("thread-name");
    const deptEl = document.getElementById("thread-department");
    const titleEl = document.getElementById("thread-title");
    const contentEl = document.getElementById("thread-content");
    const errorEl = document.getElementById("thread-form-error");

    form.addEventListener("submit", (evt) => {
      evt.preventDefault();
      const state = {
        name: nameEl.value,
        department: deptEl.value,
        title: titleEl.value,
        content: contentEl.value
      };
      const result = validateNewThread(state);
      if (!result.valid) {
        errorEl.textContent = "Please fill in the required field(s): " + result.missing.join(", ") + ".";
        errorEl.hidden = false;
        return;
      }
      errorEl.hidden = true;
      createThread(state);
      form.reset();
      renderThreadFeed();
    });

    renderThreadFeed();
  }

  /* =====================================================================
     SECTION: DASHBOARD (Technical_Dashboard_Section)
     ===================================================================== */

  let tagTrendChartInstance = null;

  function renderMetricCards() {
    const container = document.getElementById("metric-cards");
    container.innerHTML = "";

    const metricDefs = [
      { label: "Total Ideas Submitted", key: "totalIdeas" },
      { label: "Total Issues Reported", key: "totalIssues" }
    ];

    metricDefs.forEach((def) => {
      const card = document.createElement("div");
      card.className = "metric-card surface";
      const label = document.createElement("div");
      label.className = "metric-card__label";
      label.textContent = def.label;
      const value = document.createElement("div");
      value.className = "metric-card__value";
      value.textContent = String(MockDataStore.getMetric(def.key));
      card.appendChild(label);
      card.appendChild(value);
      container.appendChild(card);
    });
  }

  function renderTagTrendChart() {
    const container = document.getElementById("tag-trend-chart-container");
    const topTags = computeTopTags(MockDataStore.tagFrequencies, 10);

    if (tagTrendChartInstance) {
      tagTrendChartInstance.destroy();
      tagTrendChartInstance = null;
    }

    if (topTags.length === 0) {
      container.innerHTML = '<div class="empty-state">No tag data available.</div>';
      return;
    }

    if (typeof Chart !== "function") {
      container.innerHTML = '<div class="empty-state">No tag data available.</div>';
      return;
    }

    container.innerHTML = '<canvas id="tag-trend-chart" height="260"></canvas>';
    const canvas = document.getElementById("tag-trend-chart");
    const ctx = canvas.getContext("2d");

    tagTrendChartInstance = new Chart(ctx, {
      type: "bar",
      data: {
        labels: topTags.map((t) => t.tag),
        datasets: [{
          label: "Frequency",
          data: topTags.map((t) => t.count),
          backgroundColor: "#1A73E8"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  function renderWordCloud() {
    const container = document.getElementById("word-cloud");
    container.innerHTML = "";

    const words = MockDataStore.wordFrequencies;
    if (!words || words.length === 0) {
      container.innerHTML = '<div class="empty-state">No submission data available.</div>';
      return;
    }

    const frequencies = words.map((w) => w.frequency);
    const minFreq = Math.min(...frequencies);
    const maxFreq = Math.max(...frequencies);

    words.forEach((w) => {
      const span = document.createElement("span");
      span.className = "word-cloud__term";
      span.textContent = w.term;
      const size = scaleFontSize(w.frequency, minFreq, maxFreq, 12, 48);
      span.style.fontSize = size + "px";
      container.appendChild(span);
    });
  }

  function renderSubmissionsTable() {
    const container = document.getElementById("submissions-table-container");
    const recent = getRecentSubmissions(MockDataStore.submissions, 10);

    if (recent.length === 0) {
      container.innerHTML = '<div class="empty-state">No recent submissions are available.</div>';
      return;
    }

    const table = document.createElement("table");
    table.className = "submissions-table";

    const thead = document.createElement("thead");
    thead.innerHTML = "<tr><th>Date</th><th>Type</th><th>User</th><th>Department</th><th>Tags</th></tr>";
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    recent.forEach((sub) => {
      const tr = document.createElement("tr");

      const dateTd = document.createElement("td");
      dateTd.textContent = formatDate(sub.date);

      const typeTd = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "type-badge " + (sub.type === "Idea" ? "type-badge--idea" : "type-badge--issue");
      badge.textContent = sub.type;
      typeTd.appendChild(badge);

      const userTd = document.createElement("td");
      userTd.textContent = sub.name;

      const deptTd = document.createElement("td");
      deptTd.textContent = sub.department || "";

      const tagsTd = document.createElement("td");
      tagsTd.textContent = (sub.tags && sub.tags.length > 0) ? sub.tags.join(", ") : "";

      tr.appendChild(dateTd);
      tr.appendChild(typeTd);
      tr.appendChild(userTd);
      tr.appendChild(deptTd);
      tr.appendChild(tagsTd);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);

    container.innerHTML = "";
    container.appendChild(table);
  }

  function renderDashboard() {
    renderMetricCards();
    renderTagTrendChart();
    renderWordCloud();
    renderSubmissionsTable();
  }

  /* =====================================================================
     SECTION: BOOTSTRAP
     ===================================================================== */

  function initNavigation() {
    document.querySelectorAll("[data-goto]").forEach((el) => {
      el.addEventListener("click", () => {
        NavigationController.goTo(el.getAttribute("data-goto"));
      });
      attachRipple(el);
    });

    const backBtn = document.getElementById("back-to-home-btn");
    backBtn.addEventListener("click", () => {
      NavigationController.goHome();
    });
    attachRipple(backBtn);

    NavigationController.registerOnEnter("forum", renderThreadFeed);
    NavigationController.registerOnEnter("dashboard", renderDashboard);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initIdeaForm();
    initIssueForm();
    initForum();
    attachRippleToAll(".btn");
    attachRippleToAll(".tag-pill");
    NavigationController.goTo("home");
  });

  /* Expose internals for potential future dev-only testing (no effect on
     runtime behavior; app.js remains a single self-contained script). */
  window.GeminiEnterpriseHub = {
    MockDataStore,
    truncate,
    formatDate,
    scaleFontSize,
    computeTopTags,
    getRecentSubmissions,
    EMAIL_PATTERN,
    createTagSelector,
    validateIdeaImage,
    validateIdeaForm,
    validateIssueImage,
    validateIssueForm,
    validateNewThread,
    createThread,
    validateReply,
    addReply,
    toggleExpand,
    NavigationController
  };
})();
