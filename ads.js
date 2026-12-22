// Iklan AdMob untuk aplikasi Android. Di browser, file ini tidak aktif dan game memakai iklan contoh.
// PENTING: ID di bawah adalah ID TEST resmi Google. Ganti dengan ID AdMob milik lu sebelum rilis,
// lalu ubah testing ke false.
(function () {
  const cap = window.Capacitor;
  const AD = cap && cap.Plugins && cap.Plugins.AdMob;
  const native = !!(cap && cap.isNativePlatform && cap.isNativePlatform() && AD);

  const CFG = {
    testing: true,
    banner: "ca-app-pub-3940256099942544/9214589741",
    rewarded: "ca-app-pub-3940256099942544/5224354917"
  };

  const Ads = {
    native,
    async init() {
      if (!native) return;
      try {
        await AD.initialize({});
        try {
          const ci = await AD.requestConsentInfo();
          if (ci.isConsentFormAvailable && ci.status === "REQUIRED") await AD.showConsentForm();
        } catch (e) { console.warn("Consent dilewati", e); }
        document.body.classList.add("native");
        await AD.showBanner({
          adId: CFG.banner,
          adSize: "ADAPTIVE_BANNER",
          position: "BOTTOM_CENTER",
          margin: 0,
          isTesting: CFG.testing
        });
      } catch (e) { console.warn("AdMob gagal dimulai", e); }
    },
    async rewarded(onReward, onFail) {
      let got = false;
      let h = null;
      try {
        h = await AD.addListener("onRewardedVideoAdReward", () => { got = true; });
        await AD.prepareRewardVideoAd({ adId: CFG.rewarded, isTesting: CFG.testing });
        const r = await AD.showRewardVideoAd();
        if (r && typeof r.amount !== "undefined") got = true;
      } catch (e) { console.warn("Iklan hadiah gagal", e); }
      try { if (h) h.remove(); } catch (e) {}
      if (got) onReward(); else if (onFail) onFail();
    }
  };
  window.Ads = Ads;
})();
