const noop = () => {};
const noopReturn = () => () => {};

const AdEventType = {
  LOADED: 'loaded',
  ERROR: 'error',
  OPENED: 'opened',
  CLOSED: 'closed',
  CLICKED: 'clicked',
};

const RewardedAdEventType = {
  LOADED: 'loaded',
  ERROR: 'error',
  OPENED: 'opened',
  CLOSED: 'closed',
  EARNED_REWARD: 'earned_reward',
};

const TestIds = {
  BANNER: 'test-banner',
  INTERSTITIAL: 'test-interstitial',
  REWARDED: 'test-rewarded',
};

const InterstitialAd = {
  createForAdRequest: () => ({
    addAdEventListener: noopReturn,
    load: noop,
    show: noop,
  }),
};

const RewardedAd = {
  createForAdRequest: () => ({
    addAdEventListener: noopReturn,
    load: noop,
    show: noop,
  }),
};

function mobileAds() {
  return {
    initialize: () => Promise.resolve([]),
  };
}

mobileAds.default = mobileAds;

module.exports = mobileAds;
module.exports.default = mobileAds;
module.exports.AdEventType = AdEventType;
module.exports.RewardedAdEventType = RewardedAdEventType;
module.exports.TestIds = TestIds;
module.exports.InterstitialAd = InterstitialAd;
module.exports.RewardedAd = RewardedAd;
module.exports.BannerAd = () => null;
module.exports.BannerAdSize = {};
module.exports.MaxAdContentRating = {};
