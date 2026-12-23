
(() => {
  let overrides = {}, observer, timer;

  function withoutObserver(fn) {
    if (observer) observer.disconnect();

    fn();

    if (observer) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  function isNativelyOwned(appId, el) {
    const row = el
      ? el.closest("tr")
      : document.querySelector(`tr[data-appid="${appId}"]`);

    if (row) {
      if (row.dataset.sdbNative === "1") return true;

      // Don't mistake our own owned class for SteamDB's original state.
      if (row.classList.contains("owned") && !row.classList.contains("sdb-custom-owned")) {
        row.dataset.sdbNative = "1";
        return true;
      }
    }

    return (
      window.location.pathname.startsWith(`/app/${appId}`) &&
      !!document.querySelector(".app-owned, .header-owned, .owned-badge")
    );
  }

  function updateButton(btn, appId) {
    const native = isNativelyOwned(appId, btn);
    const override = overrides[appId];
    const state = override === "unowned" && !native
      ? null
      : override || (native ? "owned" : null);

    btn.classList.remove("is-owned", "is-unowned");

    if (state === "owned") {
      btn.textContent = "✓ Owned";
      btn.classList.add("is-owned");
    } else if (state === "unowned") {
      btn.textContent = "✕ Unowned";
      btn.classList.add("is-unowned");
    } else {
      btn.textContent = "+ Own";
    }
  }

  function applyRow(row, appId) {
    const wasCustomOwned = row.classList.contains("sdb-custom-owned");
    const native = isNativelyOwned(appId, row);
    const override = overrides[appId];
    const state = override === "unowned" && !native ? null : override;

    row.classList.remove("sdb-custom-owned", "sdb-custom-unowned");

    if (state === "owned") {
      row.classList.add("sdb-custom-owned", "owned");
    } else if (state === "unowned") {
      row.classList.add("sdb-custom-unowned");
      row.classList.remove("owned");
    } else if (native) {
      row.classList.add("owned");
    } else if (wasCustomOwned) {
      // Remove the owned class we added when going back to the default state.
      row.classList.remove("owned");
    }
  }

  function toggleState(appId, btn) {
    const native = isNativelyOwned(appId, btn);
    const current = overrides[appId];

    if (native) {
      if (current === "unowned") delete overrides[appId];
      else overrides[appId] = "unowned";
    } else {
      if (current === "owned") delete overrides[appId];
      else overrides[appId] = "owned";
    }

    chrome.storage.local.set({ sdbOverrides: overrides });
    refreshAll();
  }

  function makeButton(appId) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sdb-own-btn";
    btn.dataset.sdbAppid = appId;

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleState(appId, btn);
    });

    updateButton(btn, appId);
    return btn;
  }

  function inject() {
    // Disconnect while inserting buttons so our own DOM changes don't retrigger injection.
    withoutObserver(() => {
      const pageMatch = window.location.pathname.match(/^\/app\/(\d+)/);

      if (pageMatch) {
        const appId = pageMatch[1];
        const header = document.querySelector("h1[itemprop='name'], .pagehead h1");

        if (header && !header.dataset.sdbDone) {
          header.dataset.sdbDone = "1";
          header.appendChild(makeButton(appId));
        }
      }

      const rows = document.querySelectorAll("tr[data-appid], tr.app");

      for (const row of rows) {
        const appId = row.getAttribute("data-appid");
        if (!appId) continue;

        applyRow(row, appId);

        if (row.dataset.sdbDone === "1") {
          const button = row.querySelector(".sdb-own-btn");
          if (button) updateButton(button, appId);
          continue;
        }

        row.dataset.sdbDone = "1";

        const lastCell = row.lastElementChild;
        const plusElement = lastCell?.querySelector("button, a, span, svg");

        // Some SteamDB tables put their original "+" control in the last cell.
        if (plusElement && lastCell.textContent.trim() === "+") {
          lastCell.style.whiteSpace = "nowrap";
          lastCell.insertBefore(makeButton(appId), plusElement);
          continue;
        }

        const links = row.querySelectorAll("td a[href^='/app/']");

        for (const link of links) {
          if (!link.querySelector("img") && link.textContent.trim().length > 0) {
            const button = makeButton(appId);
            button.style.marginLeft = "8px";
            button.style.marginRight = "0";

            link.parentElement.insertBefore(button, link.nextSibling);
            break;
          }
        }
      }
    });
  }

  function refreshAll() {
    withoutObserver(() => {
      for (const row of document.querySelectorAll("tr[data-appid], tr.app")) {
        const appId = row.getAttribute("data-appid");
        if (appId) applyRow(row, appId);
      }

      for (const btn of document.querySelectorAll(".sdb-own-btn")) {
        updateButton(btn, btn.dataset.sdbAppid);
      }
    });
  }

  chrome.storage.local.get({ sdbOverrides: {} }, (res) => {
    overrides = res.sdbOverrides;
    inject();

    observer = new MutationObserver(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(inject, 150);
    });

    observer.observe(document.body, { childList: true, subtree: true });
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (!changes.sdbOverrides) return;

    overrides = changes.sdbOverrides.newValue || {};
    refreshAll();
  });
})();
