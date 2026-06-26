chrome.runtime.onMessage.removeListener(messageHandler);
chrome.runtime.onMessage.addListener(messageHandler);

function messageHandler(request, sender, sendResponse) {
  if (request.action === "INIT_SNIP_PIP" || request.action === "TRIGGER_REMOTE_VIDEO_PIP") {
    const success = triggerNativeVideoPiP();
    if (success) {
      sendResponse({ status: "PiP triggered successfully" });
    }
  }
  return true;
}

function triggerNativeVideoPiP() {
  const video = document.querySelector('video');
  
  if (video) {
    if (video.requestPictureInPicture) {
      if (document.pictureInPictureElement) {
        document.exitPictureInPicture().catch(err => console.error("PiP exit error:", err));
      } else {
        video.requestPictureInPicture().catch(err => console.error("PiP enter error:", err));
      }
      return true;
    }
  }
  return false;
}