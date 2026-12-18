(function () {
  var THEME_KEY = "files_site_theme";

  function getSetting(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function setSetting(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  }

  function applyTheme(theme) {
    var t = theme === "white" ? "white" : "black";
    document.documentElement.setAttribute("data-theme", t);
  }

  applyTheme(getSetting(THEME_KEY, "black"));

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getCategoryLabel(cat) {
    var map = {
      firmwares: "Firmwares",
      firehose: "Firehose",
      software: "Software",
      sources: "Sources"
    };
    return map[cat] || cat;
  }

  function renderFileList(container, files, showCategory) {
    if (!container) return;
    if (!files || files.length === 0) {
      container.innerHTML = '<div class="empty">No files found.</div>';
      return;
    }

    var html = ['<ul class="file-list">'];
    for (var i = 0; i < files.length; i++) {
      var item = files[i];
      html.push('<li class="file-item">');
      html.push('<div class="file-head">');
      html.push('<span class="file-name">' + escapeHtml(item.name) + "</span>");
      if (showCategory) {
        html.push(
          '<span class="file-meta">' +
            escapeHtml(getCategoryLabel(item.category)) +
            "</span>"
        );
      }
      html.push("</div>");
      if (item.note) {
        html.push('<div class="file-note">' + escapeHtml(item.note) + "</div>");
      }
      if (Array.isArray(item.links) && item.links.length > 0) {
        html.push('<div class="file-links">');
        for (var j = 0; j < item.links.length; j++) {
          var link = item.links[j];
          var label = link.label || "Download " + (j + 1);
          html.push(
            '<a href="' +
              escapeHtml(link.url) +
              '" target="_blank" rel="noopener noreferrer">' +
              escapeHtml(label) +
              "</a>"
          );
        }
        html.push("</div>");
      }
      html.push("</li>");
    }
    html.push("</ul>");
    container.innerHTML = html.join("");
  }

  function localSearch(files, query) {
    var q = (query || "").trim().toLowerCase();
    if (!q) return files.slice();
    var terms = q.split(/\s+/);
    return files.filter(function (item) {
      var haystack = [item.name || "", item.note || "", item.category || ""]
        .join(" ")
        .toLowerCase();
      return terms.every(function (t) {
        return haystack.indexOf(t) !== -1;
      });
    });
  }

  function initCounts() {
    var files = Array.isArray(window.FILES) ? window.FILES : [];
    var counts = { firmwares: 0, firehose: 0, software: 0, sources: 0 };
    for (var i = 0; i < files.length; i++) {
      if (counts.hasOwnProperty(files[i].category)) {
        counts[files[i].category]++;
      }
    }
    Object.keys(counts).forEach(function (cat) {
      var el = document.querySelector('[data-count="' + cat + '"]');
      if (el) el.textContent = String(counts[cat]);
    });
  }

  function initFilePage() {
    var listEl = document.getElementById("file-list");
    if (!listEl) return;

    var allFiles = Array.isArray(window.FILES) ? window.FILES : [];
    var category = document.body.getAttribute("data-category") || "all";
    var scopedFiles =
      category === "all"
        ? allFiles
        : allFiles.filter(function (f) {
            return f.category === category;
          });
    var showCategory = category === "all";

    var inputEl = document.getElementById("search-input");
    var clearBtn = document.getElementById("clear-search-btn");
    var statusEl = document.getElementById("search-status");

    function runSearch() {
      var q = inputEl ? inputEl.value : "";
      var found = localSearch(scopedFiles, q);
      renderFileList(listEl, found, showCategory);
      if (statusEl) {
        statusEl.textContent = q.trim()
          ? "Matches: " + found.length
          : "Total: " + scopedFiles.length;
      }
    }

    runSearch();

    if (inputEl) {
      inputEl.addEventListener("input", runSearch);
    }

    if (clearBtn && inputEl) {
      clearBtn.addEventListener("click", function () {
        inputEl.value = "";
        runSearch();
      });
    }
  }

  function initSettingsPage() {
    var themeEl = document.getElementById("theme-select");
    if (!themeEl) return;

    var statusEl = document.getElementById("settings-status");
    themeEl.value = getSetting(THEME_KEY, "black");

    themeEl.addEventListener("change", function () {
      var val = themeEl.value === "white" ? "white" : "black";
      applyTheme(val);
      setSetting(THEME_KEY, val);
      if (statusEl) statusEl.textContent = "Saved.";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initCounts();
    initFilePage();
    initSettingsPage();
  });
})();
