// Service Worker.

chrome.action.onClicked.addListener(() => {
    // Параметры для открытия нового окна
    const createData = {
        url: chrome.runtime.getURL("popup.html"),
        type: "popup",
        width: 365,
        height: 550
    };

    // Открываем окно
    chrome.windows.create(createData, (window) => {
        console.log("Generator is opened in new window:", window.id);
    });
});