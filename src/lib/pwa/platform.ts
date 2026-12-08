export type DeviceCategory = "mobile" | "tablet" | "desktop";

export type PwaPlatform =
  | "ios-iphone"
  | "ios-ipad"
  | "android-phone"
  | "android-tablet"
  | "windows"
  | "macos"
  | "linux"
  | "chromeos"
  | "other";

export type PwaBrowser =
  | "safari"
  | "chrome"
  | "edge"
  | "samsung"
  | "firefox"
  | "opera"
  | "ios-alt"
  | "in-app"
  | "other";

export type InstallScenario =
  | "in-app"
  | "ios-safari"
  | "ios-alt"
  | "android-manual"
  | "macos-safari"
  | "chromium-desktop"
  | "unsupported-browser";

export interface PwaEnvironment {
  isStandalone: boolean;
  isInAppBrowser: boolean;
  inAppSource: string | null;
  deviceCategory: DeviceCategory;
  platform: PwaPlatform;
  browser: PwaBrowser;
  scenario: InstallScenario;
}

export interface EnvironmentProbeInput {
  userAgent?: string;
  navigatorPlatform?: string;
  maxTouchPoints?: number;
  userAgentDataMobile?: boolean;
  isStandalone?: boolean;
}

export function isStandaloneDisplayMode(): boolean {
  if (typeof window === "undefined") return false;

  if (typeof window.matchMedia === "function") {
    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: minimal-ui)").matches ||
      window.matchMedia("(display-mode: window-controls-overlay)").matches
    ) {
      return true;
    }
  }

  const nav = window.navigator as Navigator & { standalone?: boolean };
  if (nav && nav.standalone === true) {
    return true;
  }

  if (typeof document !== "undefined" && document.referrer?.startsWith("android-app://")) {
    return true;
  }

  return false;
}

function detectInAppBrowser(ua: string): string | null {
  if (/FBAN|FBAV/i.test(ua)) return "Facebook";
  if (/Instagram/i.test(ua)) return "Instagram";
  if (/LinkedInApp/i.test(ua)) return "LinkedIn";
  if (/Snapchat/i.test(ua)) return "Snapchat";
  if (/MicroMessenger/i.test(ua)) return "WeChat";
  if (/Line\//i.test(ua)) return "LINE";
  if (/Twitter|TwitterAndroid/i.test(ua)) return "X (Twitter)";
  if (/WhatsApp/i.test(ua)) return "WhatsApp";
  if (/Telegram/i.test(ua)) return "Telegram";
  if (/; wv\)/i.test(ua) || (/Android/i.test(ua) && /Version\/\d+\.\d+.*Chrome\//i.test(ua) && !/SamsungBrowser/i.test(ua))) {
    return "in-app browser";
  }
  return null;
}

export function detectPwaEnvironment(overrides?: EnvironmentProbeInput): PwaEnvironment {
  const nav = typeof navigator !== "undefined"
    ? (navigator as Navigator & { userAgentData?: { mobile?: boolean } })
    : undefined;

  const ua = overrides?.userAgent ?? nav?.userAgent ?? "";
  const navPlatform = overrides?.navigatorPlatform ?? nav?.platform ?? "";
  const maxTouchPoints = overrides?.maxTouchPoints ?? nav?.maxTouchPoints ?? 0;
  const userAgentDataMobile = overrides?.userAgentDataMobile ?? nav?.userAgentData?.mobile;
  const standalone = overrides?.isStandalone ?? isStandaloneDisplayMode();

  const inAppSource = detectInAppBrowser(ua);
  const isInAppBrowser = inAppSource !== null;

  // Platform classification (feature check handles iPadOS desktop-mode Safari on MacIntel with multi-touch)
  const isIPad = /iPad/i.test(ua) || (navPlatform === "MacIntel" && maxTouchPoints > 1);
  const isIPhone = !isIPad && /iPhone|iPod/i.test(ua);
  const isIOS = isIPad || isIPhone;
  const isAndroid = !isIOS && /Android/i.test(ua);
  const isAndroidMobile = isAndroid && (userAgentDataMobile === true || /Mobile/i.test(ua));

  let platform: PwaPlatform = "other";
  let deviceCategory: DeviceCategory = "desktop";

  if (isIPhone) {
    platform = "ios-iphone";
    deviceCategory = "mobile";
  } else if (isIPad) {
    platform = "ios-ipad";
    deviceCategory = "tablet";
  } else if (isAndroid) {
    platform = isAndroidMobile ? "android-phone" : "android-tablet";
    deviceCategory = isAndroidMobile ? "mobile" : "tablet";
  } else if (/CrOS/i.test(ua)) {
    platform = "chromeos";
    deviceCategory = "desktop";
  } else if (/Windows/i.test(ua)) {
    platform = "windows";
    deviceCategory = "desktop";
  } else if (/Macintosh|Mac OS X/i.test(ua)) {
    platform = "macos";
    deviceCategory = "desktop";
  } else if (/Linux|X11/i.test(ua)) {
    platform = "linux";
    deviceCategory = "desktop";
  }

  // Browser classification
  let browser: PwaBrowser = "other";
  if (isInAppBrowser) {
    browser = "in-app";
  } else if (isIOS) {
    if (/CriOS|EdgiOS|FxiOS|OPiOS/i.test(ua)) {
      browser = "ios-alt";
    } else {
      browser = "safari";
    }
  } else if (/SamsungBrowser/i.test(ua)) {
    browser = "samsung";
  } else if (/EdgA?|Edg\//i.test(ua)) {
    browser = "edge";
  } else if (/OPR|OPT/i.test(ua)) {
    browser = "opera";
  } else if (/Firefox|FxiOS/i.test(ua)) {
    browser = "firefox";
  } else if (/Chrome|Chromium/i.test(ua)) {
    browser = "chrome";
  } else if (/Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|SamsungBrowser/i.test(ua)) {
    browser = "safari";
  }

  // Determine instructional scenario when deferred native prompt is unavailable
  let scenario: InstallScenario = "chromium-desktop";
  if (isInAppBrowser) {
    scenario = "in-app";
  } else if (isIOS) {
    scenario = browser === "ios-alt" ? "ios-alt" : "ios-safari";
  } else if (isAndroid) {
    scenario = "android-manual";
  } else if (platform === "macos" && browser === "safari") {
    scenario = "macos-safari";
  } else if (browser === "chrome" || browser === "edge" || browser === "opera" || browser === "samsung") {
    scenario = "chromium-desktop";
  } else {
    scenario = "unsupported-browser";
  }

  return {
    isStandalone: standalone,
    isInAppBrowser,
    inAppSource,
    deviceCategory,
    platform,
    browser,
    scenario,
  };
}
