export const REPRICE_CHANGE_TREE_CODES = {
  onlyLowest: {
    default: 1,
    belowMinimum: {
      dontReprice: 2,
      setMinimum: 3,
      byCompetition: 4
    },
    aboveMaximum: {
      dontReprice: 5,
      setMaximum: 6,
      byCompetition: 7
    },
    noCompetitor: {
      dontReprice: 8,
      setMaximum: 9,
      byCompetition: 10
    },
    ifYouAreOnlySeller: {
      dontReprice: 70,
      setMaximum: 71,
    }
  },
  onlyBuyBox: {
    default: 11,
    belowMinimum: {
      dontReprice: 12,
      setMinimum: 13,
      byCompetition: 14
    },
    aboveMaximum: {
      dontReprice: 15,
      setMaximum: 16,
      byCompetition: 17
    },
    noCompetitor: {
      dontReprice: 18,
      setMaximum: 19,
      byCompetition: 20
    },
    ifYouAreOnlySeller: {
      dontReprice: 72,
      setMaximum: 73,
    }
  },
  buyBoxThenLowest: {
    onlyBuyBox: {
      default: 21,
      belowMinimum: {
        dontReprice: 22,
        setMinimum: 23,
        byCompetition: 24
      },
      aboveMaximum: {
        dontReprice: 25,
        setMaximum: 26,
        byCompetition: 27
      },
      noCompetitor: {
        dontReprice: 28,
        setMaximum: 29,
        byCompetition: 30
      },
      ifYouAreOnlySeller: {
        dontReprice: 74,
        setMaximum: 75,
      }
    },
    onlyLowest: {
      default: 31,
      belowMinimum: {
        dontReprice: 32,
        setMinimum: 33,
        byCompetition: 34
      },
      aboveMaximum: {
        dontReprice: 35,
        setMaximum: 36,
        byCompetition: 37
      },
      noCompetitor: {
        dontReprice: 38,
        setMaximum: 39,
        byCompetition: 40
      },
      ifYouAreOnlySeller: {
        dontReprice: 76,
        setMaximum: 77,
      }
    }
  },
  lowestThenBuyBox: {
    onlyBuyBox: {
      default: 41,
      belowMinimum: {
        dontReprice: 42,
        setMinimum: 43,
        byCompetition: 44
      },
      aboveMaximum: {
        dontReprice: 45,
        setMaximum: 46,
        byCompetition: 47
      },
      noCompetitor: {
        dontReprice: 48,
        setMaximum: 49,
        byCompetition: 50
      },
      ifYouAreOnlySeller: {
        dontReprice: 78,
        setMaximum: 79,
      }
    },
    onlyLowest: {
      default: 51,
      belowMinimum: {
        dontReprice: 52,
        setMinimum: 53,
        byCompetition: 54
      },
      aboveMaximum: {
        dontReprice: 55,
        setMaximum: 56,
        byCompetition: 57
      },
      noCompetitor: {
        dontReprice: 58,
        setMaximum: 59,
        byCompetition: 60
      },
      ifYouAreOnlySeller: {
        dontReprice: 80,
        setMaximum: 81,
      }
    }
  },
  buyBoxWinner: {
    dontReprice: 61,
    byCompetition: {
      competitionBelowBuyBoxExists: 62,
      competitionBelowBuyBoxNotExists: 63
    },
    ifYouAreOnlySeller: {
      dontReprice: 82,
      setMaximum: 83,
    }
  },

  binarySearch: {
    productOutOfStockSetMaximum: 200,
    pendingPriceHistory: 201,
    buyBoxSuppressed: 202,
    buyBoxWinner: {
      priceInRange: {
        lowerLimitLessThanUpperLimit: 203,
        isPreviousBuyBoxWinnerIncrement: 204,
        firstTimeRepricing: 205,
        decreasePriceIfSuppressedBuyBox: 210,
        simplyStopProcessing: 211
      },
      priceNotInRange: {
        simplyStopProcessing: 206
      }
    },
    notBuyBoxWinner: {
      priceInRange: {
        repricingWhenCounterisNot0Decrement: 207
      },
      priceNotInRange: {
        isPreviousBuyBoxWinnerDecrement: 208,
        repricingWhenCounterisNot0SetToMin: 209,
        matchBuyboxIfNotFound: 212
      },
    },
  },

  upDownSearch: {
    productOutOfStockSetMaximum: 220,
    strategyIsNotUpDown: 221,
    buyBoxSuppressed: 222,
    pendingPriceHistory: 223,
    buyBoxWinner: {
      myOfferPriceEqualToMaximumSellPrice: 224,
      manualPriceIncrement: 225,
      newPriceValid: {
        decreasePriceBuyBoxIsSuppressed: 233,
        priceMatchingOldPrice: 234,

      },
    },
    notBuyBoxWinner: {
      myOfferPriceToEqualMinimumSellPrice: {
        matchNextBestOfferPrice: 226,
        noNextBestOfferPrice: 231
      },
      manualPriceDecrement: 227,
      newPriceValid: {
        decreasePriceBuyBoxIsSuppressed: 229,
        priceMatchingOldPrice: 230,
      }
    },
  },

  productOutOfStockSetMaximum: 64,
  setToMinimum: 65,
  setToMaximum: 66,
  setToMaximumForSleepMode: 67,
  manualPriceChange: 68,
  manualPriceChangeToMinimum: 69,
  manualPriceIncrement: 84,
  manualPriceDecrement: 85,
  matchBuyboxIfNotFound: 86,
  decreasePriceIfSuppressed: 87,
  priceIncreasedByBinarySearch: 88,
  priceDecreasedByBinarySearch: 89,
  matchNextBestIfNoBuyBoxAtMin: 90,
};

const REPRICE_MAPPING = {
  buyBoxThenLowest: '',
  lowestThenBuyBox: '',
  onlyBuyBox: 'Competiting for BuyBox',
  onlyLowest: 'Competiting against Lowest Offer',
  default: 'Calculated price based on strategy',
  belowMinimum: 'it is below minimum price',
  aboveMaximum: 'it is above maximum price',
  noCompetitor: 'No competitor found',
  ifYouAreOnlySeller: 'You are only seller',
  dontReprice: 'Do not reprice',
  setMinimum: 'Set price to minimum',
  setMaximum: 'Set price to maximum',
  byCompetition: 'Reprice to competition above minimum price',
  competitionBelowBuyBoxExists: 'If offers below or equal buybox exist',
  competitionBelowBuyBoxNotExists: 'If offers below or equal buybox not exist',
  productOutOfStockSetMaximum: 'Set price to maximum because Out of stock',
  setToMinimum: 'Set price to minimum as price is below minimum',
  setToMaximum: 'Set price to maximum as price is above maximum',
  setToMaximumForSleepMode: 'set price to maximum during sleep mode of repricer',
  manualPriceChange: 'Manual price change on minimum and maximum price change',
  manualPriceChangeToMinimum: 'Change price to minimum to get buybox',
  manualPriceIncrement: 'Increase price to increase profit',
  manualPriceDecrement: 'Decrease price to reachieve buybox',
  matchBuyboxIfNotFound: 'Match best price if buybox not found',
  decreasePriceIfSuppressed: 'Buybox suppressed, Decreasing price',
  priceIncreasedByBinarySearch: 'Increase price by built in Algorithm',
  priceDecreasedByBinarySearch: 'Decrease price by built in Algorithm',

  // ******************************       BINARY SEARCH CODES        ******************************

  binarySearch: 'In Binary Search',
  buyBoxWinner: 'You are buybox winner',
  priceInRange: 'Your Offer Price is in range',
  priceNotInRange: 'Your Offer Price is not in range',

  pendingPriceHistory: 'Previous Price Change is in progress',
  buyBoxSuppressed: 'BuyBox is Suppressed',
  lowerLimitLessThanUpperLimit: 'Lower Limit is Less Than Upper Limit, Increase amount by binary search',
  isPreviousBuyBoxWinnerIncrement: 'You are a Previous BuyBox Winner, Increase by percentage',
  isPreviousBuyBoxWinnerDecrement: 'You are a Previous BuyBox Winner, Decrease by percentage',
  firstTimeRepricing: 'First Time Product Repricing, Increase by percentage',
  decreasePriceIfSuppressedBuyBox: 'BuyBox is Suppressed, So decrease price by percentage',

  notBuyBoxWinner: 'You are not a buybox winner',
  repricingWhenCounterisNot0Decrement: 'If counter is not zero, decrement by binary search',
  repricingWhenCounterisNot0SetToMin: 'If counter is not zero, set to minimum',
  simplyStopProcessing: 'Stop Processing',

  // ******************************       UP-DOWN STRATEGY CODES        ******************************

  upDownSearch: 'In Up-Down Search',
  expectedPriceEqualToNewPrice: "Expected Price is equal to new Price",
  newPriceValid: 'New Price Exists',

  strategyIsNotUpDown: 'Strategy is not Up-Down',
  myOfferPriceEqualToMaximumSellPrice: 'Your offer price is equals to maximum sell price',
  myOfferPriceToEqualMinimumSellPrice: 'Your Offer Price is equal to minimum sell price, Increase price by percentage',
  matchNextBestOfferPrice: 'Match Next Best Offer Price',
  noNextBestOfferPrice: 'There is no next best offer in range, stop processing',
  decreasePriceBuyBoxIsSuppressed: "Decrease Price To Achieve buybox",
  newPriceEqualToMyOfferPrice: "New Price of Product is equal to your offer price",
  priceMatchingOldPrice: "Current Price equals New Price, Stop Processing"

};

export const getChangeType = (obj, endValue) => {
  const keys = Object.keys(obj);
  const totalKeys = keys.length;
  for (let i = 0; i < totalKeys; i += 1) {
    const key = keys[i];
    const v = obj[key];
    if (typeof v === 'object') {
      const childKey = getChangeType(v, endValue);
      if (childKey) {
        if (REPRICE_MAPPING[key] !== '') {
          return (`${REPRICE_MAPPING[key]} , ${childKey}`);
        }

        return childKey;
      }
    } else if (v === endValue) {
      return REPRICE_MAPPING[key];
    }
  }
  return false;
};
