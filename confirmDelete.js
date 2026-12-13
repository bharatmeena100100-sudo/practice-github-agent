(function () {
  const originalConfirm = window.confirm.bind(window);
  let isConfirmingDelete = false;

  // Delete बटन दबाने पर कन्फ़र्मेशन दिखाएँ
  document.addEventListener(
    "click",
    (event) => {
      if (isConfirmingDelete) return;

      const deleteBtn = event.target.closest("button");
      if (!deleteBtn) return;

      const label = deleteBtn.textContent.trim().toLowerCase();
      const isDeleteButton =
        deleteBtn.classList.contains("delete-btn") || label.includes("delete");

      if (!isDeleteButton) return;

      const confirmed = originalConfirm(
        "क्या आप इस टास्क को डिलीट करना चाहते हैं? / Confirm delete?"
      );

      if (!confirmed) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }

      isConfirmingDelete = true;
      setTimeout(() => {
        deleteBtn.click();
        isConfirmingDelete = false;
      }, 0);
    },
    true
  );

  // सिर्फ़ टास्क लिस्ट (#taskList) के अंदर पूरे हुए टास्क के बटन पर "✓" दिखाएँ
  // फ़िल्टर बार (.filter-row) के "Completed" बटन को न छुएँ
  function updateCheckButtons() {
    const taskList = document.getElementById("taskList");
    if (!taskList) return;

    taskList.querySelectorAll("button").forEach((btn) => {
      if (btn.dataset.extrasKeep === "1") return;
      const text = btn.textContent.trim();
      if (text === "✓ Completed" || text === "Completed") {
        btn.textContent = "✓";
      }
    });
  }

  window.addEventListener("DOMContentLoaded", updateCheckButtons);
  new MutationObserver(updateCheckButtons).observe(
    document.body || document.documentElement,
    {
      childList: true,
      subtree: true,
    }
  );
})();
