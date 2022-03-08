import React from 'react';
import { Steps, Icon, PageHeader, Input, Select, Switch, Button, Form, Spin, Card } from 'antd';
import { round, isEmpty } from 'lodash';
import moment from 'moment';

const { Step } = Steps;
const { Option } = Select;
let strategyID = null;
let loading = false;
const MONTHLY_STORAGE_FEE = {
  STANDARD: {
    JAN_SEP: 0.75,
    OCT_DEC: 2.40
  },
  OVERSIZE: {
    JAN_SEP: 0.48,
    OCT_DEC: 1.20
  },
  JAN_SEP: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  OCT_DEC: [10, 11, 12]
};

class Grid extends React.Component {
  state = {
    disableDone: false,
    showSyncSpin: false,
    currentStep: 0,
    allShown: false,
    strategyType: 'onlyBuyBox',
    assignAllProduct: false,
    competeDifferentlyWithAmazon: false,
    competeDifferentlyWithFBA: false,
    competeDifferentlyWithFBM: false,
    defaultCompetitorFieldFlag: true,
    amazonCompetitorFieldFlag: true,
    fbaCompetitorFieldFlag: true,
    fbmCompetitorFieldFlag: true,
    extremeSectionNoCompetitor: 'byCompetition',
    extremeSectionOfferBelowYourMinimumPrice: 'byCompetition',
    extremeSectionOfferAboveYourMaximumPrice: 'setMaximum',
    extremeSectionOnlySeller: 'setMaximum',
    extremeSectionNoCompetitorFieldFlag: true,
    extremeSectionBelowMinimumPriceFieldFlag: true,
    extremeSectionAboveMaximumPriceFieldFlag: true,
    acquiredBuyBoxFieldFlag: true,
    profitType: 'manualPricing',
    // Error Flags
    strategyNameError: false,
    inputDefaultCompetitorError: false,
    inputAmazonCompetitorError: false,
    inputFBACompetitorError: false,
    inputFBMCompetitorError: false,
    inputNoCompititorError: false,
    inputBelowMinimumError: false,
    inputAboveMaximumError: false,
    inputAccuiredBuyBoxError: false,
    minimumSellPrice: 0,
    maximumSellPrice: 0,
    fetchingStrategy: true
  }

  componentDidMount() {
    this.props.getProduct();
    strategyID = this.props.match.params.id;

    if (strategyID !== '+') {
      this.props.getStrategy(strategyID)
        .then(() => {
          const generatedFieldsData = this.generateFieldsDataUsingHash(this.props.Strategies.hashToLoad);
          this.setState({ fetchingStrategy: false });
          this.props.form.setFieldsValue(generatedFieldsData);
        })
    } else {
      this.setState({ allShown: false });
      this.setState({ fetchingStrategy: false });
    }
    this.props.isDataSynced()
      .then(() => {
        if (this.props.Setting.dataSynced === false) {
          this.setState({ showSyncSpin: true });
        }
      });
  }

  generateFieldsDataUsingHash = (hashFromBackend) => {
    const fieldsData = {
      strategyName: hashFromBackend.name
    };

    // Competition
    this.setState({ strategyType: hashFromBackend.competitionType });
    // if(hashFromBackend.competitionType === 'onlyBuyBox') {
    //   fieldsData.competitionType = 'onlyBuyBox';
    //   fieldsData.buyboxOffer = hashFromBackend.onlyBuyBox.buyBox;

    // } else if(hashFromBackend.competitionType === 'onlyLowest') {
    //   fieldsData.competitionType = 'onlyLowest';
    //   fieldsData.lowestOffer = hashFromBackend.onlyLowest.lowest;

    // } else if(hashFromBackend.competitionType === 'buyBoxThenLowest') {
    //   fieldsData.competitionType = 'buyBoxThenLowest';
    //   fieldsData.buyboxOffer = hashFromBackend.buyBoxThenLowest.buyBox;
    //   fieldsData.lowestOffer = hashFromBackend.buyBoxThenLowest.lowest;
    // }
    if (!['binarySearch', 'algVersionII'].includes(hashFromBackend.competitionType)) {
      // Particular Competition
      fieldsData.defaultRepricingStrategy = hashFromBackend.settings.default.operator;
      if (hashFromBackend.settings.default.operator !== '=') {
        this.setState({ defaultCompetitorFieldFlag: true });
        fieldsData.defaultRepricingValue = hashFromBackend.settings.default.changePrice;
        fieldsData.defaultRepricingUnit = hashFromBackend.settings.default.priceType;
      } else {
        this.setState({ defaultCompetitorFieldFlag: false });
      }

      if (hashFromBackend.settings.amazon) {
        this.setState({ competeDifferentlyWithAmazon: true });
        fieldsData.amazonRepricingStrategy = hashFromBackend.settings.amazon.operator;
        if (hashFromBackend.settings.amazon.operator !== '=') {
          this.setState({ amazonCompetitorFieldFlag: true });
          fieldsData.amazonRepricingValue = hashFromBackend.settings.amazon.changePrice;
          fieldsData.amazonRepricingUnit = hashFromBackend.settings.amazon.priceType;
        } else {
          this.setState({ amazonCompetitorFieldFlag: false });
        }
      }

      if (hashFromBackend.settings.fba) {
        this.setState({ competeDifferentlyWithFBA: true });
        fieldsData.fbaRepricingStrategy = hashFromBackend.settings.fba.operator;
        if (hashFromBackend.settings.fba.operator !== '=') {
          this.setState({ fbaCompetitorFieldFlag: true });
          fieldsData.fbaRepricingValue = hashFromBackend.settings.fba.changePrice;
          fieldsData.fbaRepricingUnit = hashFromBackend.settings.fba.priceType;
        } else {
          this.setState({ fbaCompetitorFieldFlag: false });
        }
      }

      if (hashFromBackend.settings.fbm) {
        this.setState({ competeDifferentlyWithFBM: true });
        fieldsData.fbmRepricingStrategy = hashFromBackend.settings.fbm.operator;
        if (hashFromBackend.settings.fbm.operator !== '=') {
          this.setState({ fbmCompetitorFieldFlag: true });
          fieldsData.fbmRepricingValue = hashFromBackend.settings.fbm.changePrice;
          fieldsData.fbmRepricingUnit = hashFromBackend.settings.fbm.priceType;
        } else {
          this.setState({ fbmCompetitorFieldFlag: false });
        }
      }

      // Buybox Winner
      // fieldsData.competeWith = hashFromBackend.buyBoxWinner.type;
      // if(hashFromBackend.buyBoxWinner.type === 'dontReprice') {
      //   this.setState({ repricingFieldsInBuyboxWinnerSectionFlag: false });
      // } else {

      //   if(hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxExists.dontReprice) {
      //     this.setState({ buyboxWinnerSectionAnyBuyboxOfferFieldFlag: false });
      //     fieldsData.offerBelowEqualToBuyBoxStrategy = 'dontReprice'
      //   } else if (hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxExists.competeAccordingToSeller) {
      //     this.setState({ buyboxWinnerSectionAnyBuyboxOfferFieldFlag: false });
      //     fieldsData.offerBelowEqualToBuyBoxStrategy = 'competeToHigherCompetition'
      //   } else {
      //     fieldsData.offerBelowEqualToBuyBoxStrategy = hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxExists.operator;
      //     if(hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxExists.operator !== '=') {
      //       this.setState({ buyboxWinnerSectionAnyBuyboxOfferFieldFlag: true });
      //       fieldsData.offerBelowEqualToBuyBoxValue = hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxExists.changePrice;
      //       fieldsData.offerBelowEqualToBuyBoxUnit = hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxExists.priceType;
      //     } else {
      //       this.setState({ buyboxWinnerSectionAnyBuyboxOfferFieldFlag: false });
      //     }
      //   }

      if (hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxNotExists.dontReprice) {
        this.setState({ acquiredBuyBoxFieldFlag: false });
        fieldsData.noOfferBelowEqualToBuyBoxStrategy = 'dontReprice'
      } else if (hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxNotExists.competeAccordingToSeller) {
        this.setState({ acquiredBuyBoxFieldFlag: false });
        fieldsData.noOfferBelowEqualToBuyBoxStrategy = 'competeToHigherCompetition'
      } else {
        fieldsData.noOfferBelowEqualToBuyBoxStrategy = hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxNotExists.operator;
        if (hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxNotExists.operator !== '=') {
          this.setState({ acquiredBuyBoxFieldFlag: true });
          fieldsData.noOfferBelowEqualToBuyBoxValue = hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxNotExists.changePrice;
          fieldsData.noOfferBelowEqualToBuyBoxUnit = hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxNotExists.priceType;
        } else {
          this.setState({ acquiredBuyBoxFieldFlag: false });
        }
      }
      // }

      // Exclude Sellers
      // if(hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.ratingLessThan){
      //   fieldsData.sellerRating = hashFromBackend.excludeSeller.ratingLessThan;
      // }
      // if(hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.feedbackCountLessThan){
      //   fieldsData.sellerFeedbackCount = hashFromBackend.excludeSeller.feedbackCountLessThan;
      // }
      // if(hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.byIds && hashFromBackend.excludeSeller.byIds.length !== 0) {
      //   let idsString = '';
      //   for(let i = 0; i < hashFromBackend.excludeSeller.byIds.length; i++) {
      //     idsString = idsString + hashFromBackend.excludeSeller.byIds[i];
      //     if(i !== hashFromBackend.excludeSeller.byIds.length - 1) {
      //       idsString = idsString + ', ';
      //     }
      //   }
      //   fieldsData.sellerIdWantToCompeteWith = idsString;
      //   // fieldsData.sellerIdWantToCompeteWith = hashFromBackend.excludeSeller.byIds.toString();
      // }
      // if(hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.ifAmazon) {
      //   fieldsData.ifAmazon = true;
      //   this.setState({ excludeSellerSectionIfAmazon: true });
      // }
      // if(hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.ifAmazonWarehouse) {
      //   fieldsData.amazonWarehouseDeals = true;
      //   this.setState({ excludeSellerSectionAmazonWarehouseDeals: true });
      // }
      // if(hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.withFreeShipping) {
      //   fieldsData.withFreeShipping = true;
      //   this.setState({ excludeSellerSectionWithFreeShipping: true });
      // }
      // if(hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.ignoreBackordered) {
      //   fieldsData.ignoreBackordered = true;
      //   this.setState({ excludeSellerSectionIgnoreBackordered: true });
      // }

      // Extremes

      // belowMinimum
      this.setState({ extremeSectionOfferBelowYourMinimumPrice: hashFromBackend.belowMinimum.type });
      if (hashFromBackend.belowMinimum.type === 'byCompetition') {
        if (hashFromBackend.belowMinimum.byCompetition.competeAccordingToSeller) {
          this.setState({ extremeSectionBelowMinimumPriceFieldFlag: false });
          fieldsData.offerBelowYourMinimumPriceStrategy = 'competeAccordingToCompetitor';
        } else if (hashFromBackend.belowMinimum.byCompetition.operator === '=') {
          this.setState({ extremeSectionBelowMinimumPriceFieldFlag: false });
          fieldsData.offerBelowYourMinimumPriceStrategy = '=';
        } else {
          this.setState({ extremeSectionBelowMinimumPriceFieldFlag: true });
          fieldsData.offerBelowYourMinimumPriceStrategy = hashFromBackend.belowMinimum.byCompetition.operator;
          fieldsData.offerBelowYourMinimumPriceValue = hashFromBackend.belowMinimum.byCompetition.changePrice;
          fieldsData.offerBelowYourMinimumPriceUnit = hashFromBackend.belowMinimum.byCompetition.priceType;
        }
      }

      // aboveMaximum
      this.setState({ extremeSectionOfferAboveYourMaximumPrice: hashFromBackend.aboveMaximum.type });
      if (hashFromBackend.aboveMaximum.type === 'byCompetition') {
        if (hashFromBackend.aboveMaximum.byCompetition.competeAccordingToSeller) {
          this.setState({ extremeSectionAboveMaximumPriceFieldFlag: false });
          fieldsData.offerAboveYourMaximumPriceStrategy = 'competeAccordingToCompetitor';
        } else if (hashFromBackend.aboveMaximum.byCompetition.operator === '=') {
          this.setState({ extremeSectionAboveMaximumPriceFieldFlag: false });
          fieldsData.offerAboveYourMaximumPriceStrategy = '=';
        } else {
          this.setState({ extremeSectionAboveMaximumPriceFieldFlag: true });
          fieldsData.offerAboveYourMaximumPriceStrategy = hashFromBackend.aboveMaximum.byCompetition.operator;
          fieldsData.offerAboveYourMaximumPriceValue = hashFromBackend.aboveMaximum.byCompetition.changePrice;
          fieldsData.offerAboveYourMaximumPriceUnit = hashFromBackend.aboveMaximum.byCompetition.priceType;
        }
      }

      // noCompetitor
      this.setState({ extremeSectionNoCompetitor: hashFromBackend.noCompetitor.type });
      if (hashFromBackend.noCompetitor.type === 'byCompetition') {
        if (hashFromBackend.noCompetitor.byCompetition.competeAccordingToSeller) {
          this.setState({ extremeSectionNoCompetitorFieldFlag: false });
          fieldsData.noCompetitorPriceStrategy = 'competeAccordingToCompetitor';
        } else if (hashFromBackend.noCompetitor.byCompetition.operator === '=') {
          this.setState({ extremeSectionNoCompetitorFieldFlag: false });
          fieldsData.noCompetitorPriceStrategy = '=';
        } else {
          this.setState({ extremeSectionNoCompetitorFieldFlag: true });
          fieldsData.noCompetitorPriceStrategy = hashFromBackend.noCompetitor.byCompetition.operator;
          fieldsData.noCompetitorPriceValue = hashFromBackend.noCompetitor.byCompetition.changePrice;
          fieldsData.noCompetitorPriceUnit = hashFromBackend.noCompetitor.byCompetition.priceType;
        }
      }
      // You Are Only Seller
      if (hashFromBackend.ifYouAreOnlySeller) {
        this.setState({ extremeSectionOnlySeller: hashFromBackend.ifYouAreOnlySeller });
      }
    }

    // Min Max Pricing Section
    if (hashFromBackend.minMaxPricing) {
      this.setState({ profitType: hashFromBackend.minMaxPricing.profitType });
      if (hashFromBackend.minMaxPricing.profitType !== 'manualPricing') {
        fieldsData.minimumProfit = hashFromBackend.minMaxPricing.minimumProfit;
        fieldsData.maximumProfit = hashFromBackend.minMaxPricing.maximumProfit;
        fieldsData.fixedFee = hashFromBackend.minMaxPricing.fixedFee;
      }
    } else {
      this.setState({ profitType: null });
    }

    // Assign All Product Section
    this.setState({ assignAllProduct: !!hashFromBackend.assignAllProduct });

    return fieldsData;
  }

  prepareValuesForHashGenerator = (values) => {
    let modifiedValues = values;
    const {
      strategyType,
      extremeSectionNoCompetitor,
      extremeSectionOfferBelowYourMinimumPrice,
      extremeSectionOfferAboveYourMaximumPrice,
      extremeSectionOnlySeller,
      competeDifferentlyWithAmazon,
      competeDifferentlyWithFBA,
      competeDifferentlyWithFBM,
      profitType,
      assignAllProduct
    } = this.state;
    modifiedValues.competitionType = strategyType;
    modifiedValues.extremeSectionNoCompetitor = extremeSectionNoCompetitor;
    modifiedValues.offerBelowYourMinimumPrice = extremeSectionOfferBelowYourMinimumPrice;
    modifiedValues.offerAboveYourMaximumPrice = extremeSectionOfferAboveYourMaximumPrice;
    modifiedValues.extremeSectionOnlySeller = extremeSectionOnlySeller;
    if (!competeDifferentlyWithAmazon) {
      modifiedValues.amazonRepricingStrategy = null;
    }
    if (!competeDifferentlyWithFBA) {
      modifiedValues.fbaRepricingStrategy = null;
    }
    if (!competeDifferentlyWithFBM) {
      modifiedValues.fbmRepricingStrategy = null;
    }
    modifiedValues.profitType = profitType;
    if (profitType === 'manualPricing') {
      modifiedValues.minimumProfit = null;
      modifiedValues.maximumProfit = null;
      // } else if (profitType === 'roiPercentage' || profitType === 'profitMargin') {
      //   modifiedValues.minMaxPricingOperator = '%';
      //   modifiedValues.minimumProfit = parseFloat(values.minimumProfit);
      //   modifiedValues.maximumProfit = parseFloat(values.maximumProfit);
    } else {
      const { minimumProfit, maximumProfit, fixedFee } = values;
      modifiedValues.minMaxPricingOperator = '%';
      modifiedValues.minimumProfit = parseFloat(minimumProfit);
      modifiedValues.maximumProfit = parseFloat(maximumProfit);
      modifiedValues.fixedFee = isEmpty(fixedFee) ? 0 : parseFloat(fixedFee);
    }

    if (assignAllProduct) {
      modifiedValues.assignAllProduct = true;
    } else {
      modifiedValues.assignAllProduct = false;
    }

    return modifiedValues;
  }

  generateHashForBackend = (values) => {
    const hashForBackend = {
      userId: this.props.currentUser.id,
      // companyId: this.props.currentUser.company_id,
      name: values.strategyName,
      competitionType: values.competitionType,
    }

    if (!['binarySearch', 'algVersionII'].includes(values.competitionType)) {
      // Competition
      if (values.competitionType === 'onlyBuyBox') {
        hashForBackend.onlyBuyBox = { buyBox: 'all'/*values.buyboxOffer*/ };
      } else if (values.competitionType === 'onlyLowest') {
        hashForBackend.onlyLowest = { lowest: 'all'/*values.lowestOffer*/ };
        // } else if(values.competitionType === 'buyBoxThenLowest') {
        //   hashForBackend.buyBoxThenLowest = {
        //     buyBox: values.buyboxOffer,
        //     lowest: values.lowestOffer
        //   }
      }

      // Particular Competition
      const settings = {};
      const defaults = {
        operator: values.defaultRepricingStrategy
      };

      if (values.defaultRepricingStrategy !== '=') {
        defaults.changePrice = parseFloat(values.defaultRepricingValue);
        defaults.priceType = values.defaultRepricingUnit;
      }
      settings.default = { ...defaults };
      if (values.amazonRepricingStrategy) {
        const amazon = {
          operator: values.amazonRepricingStrategy
        }
        if (values.amazonRepricingStrategy !== '=') {
          amazon.changePrice = parseFloat(values.amazonRepricingValue);
          amazon.priceType = values.amazonRepricingUnit;
        }
        settings.amazon = amazon;
      }
      if (values.fbaRepricingStrategy) {
        const fba = {
          operator: values.fbaRepricingStrategy
        }
        if (values.fbaRepricingStrategy !== '=') {
          fba.changePrice = parseFloat(values.fbaRepricingValue);
          fba.priceType = values.fbaRepricingUnit;
        }
        settings.fba = fba;
      }
      if (values.fbmRepricingStrategy) {
        const fbm = {
          operator: values.fbmRepricingStrategy
        }
        if (values.fbmRepricingStrategy !== '=') {
          fbm.changePrice = parseFloat(values.fbmRepricingValue);
          fbm.priceType = values.fbmRepricingUnit;
        }
        settings.fbm = fbm;
      }

      hashForBackend.settings = settings;

      // Buy Box Winner
      const buyBoxWinner = {
        // type: values.competeWith
        type: 'All'
      };
      if (values.competeWith !== 'dontReprice') {
        const byCompetition = {};
        const competitionBelowBuyBoxExists = {};
        const competitionBelowBuyBoxNotExists = {};

        // if(values.offerBelowEqualToBuyBoxStrategy === 'dontReprice') {
        //   competitionBelowBuyBoxExists.dontReprice = true;
        // } else if(values.offerBelowEqualToBuyBoxStrategy === 'competeToHigherCompetition') {
        //   competitionBelowBuyBoxExists.competeAccordingToSeller = true;
        // } else {
        //   competitionBelowBuyBoxExists.operator = values.offerBelowEqualToBuyBoxStrategy;
        //   if(values.offerBelowEqualToBuyBoxStrategy !== '=') {
        //     competitionBelowBuyBoxExists.changePrice = parseFloat(values.offerBelowEqualToBuyBoxValue);
        //     competitionBelowBuyBoxExists.priceType = values.offerBelowEqualToBuyBoxUnit;
        //   }
        // }

        competitionBelowBuyBoxExists.dontReprice = true;
        byCompetition.competitionBelowBuyBoxExists = competitionBelowBuyBoxExists;

        if (values.noOfferBelowEqualToBuyBoxStrategy === 'dontReprice') {
          competitionBelowBuyBoxNotExists.dontReprice = true;
        } else if (values.noOfferBelowEqualToBuyBoxStrategy === 'competeToHigherCompetition') {
          competitionBelowBuyBoxNotExists.competeAccordingToSeller = true;
        } else {
          competitionBelowBuyBoxNotExists.operator = values.noOfferBelowEqualToBuyBoxStrategy;
          if (values.noOfferBelowEqualToBuyBoxStrategy !== '=') {
            competitionBelowBuyBoxNotExists.changePrice = parseFloat(values.noOfferBelowEqualToBuyBoxValue);
            competitionBelowBuyBoxNotExists.priceType = values.noOfferBelowEqualToBuyBoxUnit;
          }
        }
        byCompetition.competitionBelowBuyBoxNotExists = competitionBelowBuyBoxNotExists;
        buyBoxWinner.byCompetition = byCompetition;
      }
      hashForBackend.buyBoxWinner = buyBoxWinner;

      // Exclude Sellers
      // const excludeSeller = {};

      // if(values.sellerRating){
      //   excludeSeller.ratingLessThan = parseFloat(values.sellerRating);
      // }
      // if(values.sellerFeedbackCount){
      //   excludeSeller.feedbackCountLessThan = parseFloat(values.sellerFeedbackCount);
      // }
      // if(values.sellerIdWantToCompeteWith){
      //   const splitedIds = values.sellerIdWantToCompeteWith.split(',');
      //   const trimedIds = splitedIds.map((id) => id.trim());
      //   const filteredIds = trimedIds.filter((id) => { if(id) return true; });
      //   excludeSeller.byIds = filteredIds;
      // }
      // if(values.ifAmazon){
      //   excludeSeller.ifAmazon = true;
      // }
      // if(values.amazonWarehouseDeals){
      //   excludeSeller.ifAmazonWarehouse = true;
      // }
      // if(values.withFreeShipping){
      //   excludeSeller.withFreeShipping = true;
      // }
      // if(values.ignoreBackordered){
      //   excludeSeller.ignoreBackordered = true;
      // }
      // hashForBackend.excludeSeller = excludeSeller;

      // Extremes
      // belowMinimum
      const belowMinimum = {
        type: values.offerBelowYourMinimumPrice
      };
      if (values.offerBelowYourMinimumPrice === 'byCompetition') {
        const byCompetition = {}
        if (values.offerBelowYourMinimumPriceStrategy === 'competeAccordingToCompetitor') {
          byCompetition.competeAccordingToSeller = true;
        } else if (values.offerBelowYourMinimumPriceStrategy === '=') {
          byCompetition.operator = values.offerBelowYourMinimumPriceStrategy;
        } else {
          byCompetition.operator = values.offerBelowYourMinimumPriceStrategy;
          byCompetition.changePrice = parseFloat(values.offerBelowYourMinimumPriceValue);
          byCompetition.priceType = values.offerBelowYourMinimumPriceUnit;
        }
        belowMinimum.byCompetition = byCompetition;
      }
      hashForBackend.belowMinimum = belowMinimum;

      // aboveMaximum
      const aboveMaximum = {
        type: values.offerAboveYourMaximumPrice
      };
      if (values.offerAboveYourMaximumPrice === 'byCompetition') {
        const byCompetition = {}
        if (values.offerAboveYourMaximumPriceStrategy === 'competeAccordingToCompetitor') {
          byCompetition.competeAccordingToSeller = true;
        } else if (values.offerAboveYourMaximumPriceStrategy === '=') {
          byCompetition.operator = values.offerAboveYourMaximumPriceStrategy;
        } else {
          byCompetition.operator = values.offerAboveYourMaximumPriceStrategy;
          byCompetition.changePrice = parseFloat(values.offerAboveYourMaximumPriceValue);
          byCompetition.priceType = values.offerAboveYourMaximumPriceUnit;
        }
        aboveMaximum.byCompetition = byCompetition;
      }
      hashForBackend.aboveMaximum = aboveMaximum;

      // noCompetitor
      const noCompetitor = {
        type: values.extremeSectionNoCompetitor
      };
      if (values.extremeSectionNoCompetitor === 'byCompetition') {
        const byCompetition = {}
        if (values.noCompetitorPriceStrategy === 'competeAccordingToCompetitor') {
          byCompetition.competeAccordingToSeller = true;
        } else if (values.noCompetitorPriceStrategy === '=') {
          byCompetition.operator = values.noCompetitorPriceStrategy;
        } else {
          byCompetition.operator = values.noCompetitorPriceStrategy;
          byCompetition.changePrice = parseFloat(values.noCompetitorPriceValue);
          byCompetition.priceType = values.noCompetitorPriceUnit;
        }
        noCompetitor.byCompetition = byCompetition;
      }
      hashForBackend.noCompetitor = noCompetitor;

      // You Are Only Seller
      hashForBackend.ifYouAreOnlySeller = values.extremeSectionOnlySeller;
    }

    // Minimum Maximum Pricing Technique
    const minMaxPricing = {
      profitType: values.profitType,
    };
    if (values.profitType !== 'manualPricing') {
      minMaxPricing.operator = values.minMaxPricingOperator;
      minMaxPricing.minimumProfit = values.minimumProfit;
      minMaxPricing.maximumProfit = values.maximumProfit;
      if (values.profitType !== 'fixedProfit') {
        minMaxPricing.fixedFee = values.fixedFee;
      }
    }
    hashForBackend.minMaxPricing = minMaxPricing;

    hashForBackend.assignAllProduct = values.assignAllProduct;

    return hashForBackend;
  }

  getStepState = (stepNo) => {
    const { currentStep } = this.state;
    if (stepNo === currentStep) {
      return 'process'
    } else if (stepNo > currentStep) {
      return 'wait'
    } else if (stepNo < currentStep) {
      return 'finish'
    }
  }

  minMaxPricingLabel = (minMax) => {
    const { profitType } = this.state;
    if (profitType === 'roiPercentage') {
      return minMax + ' Return'
    } else if (profitType === 'profitMargin') {
      return minMax + ' Margin'
    } else if (profitType === 'fixedProfit') {
      return minMax + ' Profit'
    }
    return minMax;
  }

  isNumberValidator = (rule, value, callback) => {
    if (value && isNaN(value)) {
      callback('Please enter a number!');
    } else if (!value) {
      callback('Please enter a number!');
    }
    callback();
  }

  getActiveClassNoCompetitor = (value, className) => {
    const { extremeSectionNoCompetitor } = this.state;
    if (extremeSectionNoCompetitor === value) {
      return className + ' active';
    } else {
      return className;
    }
  }

  getActiveClassOfferBelowYourMinimumPrice = (value, className) => {
    const { extremeSectionOfferBelowYourMinimumPrice } = this.state;
    if (extremeSectionOfferBelowYourMinimumPrice === value) {
      return className + ' active';
    } else {
      return className;
    }
  }

  getActiveClassOfferAboveYourMaximumPrice = (value, className) => {
    const { extremeSectionOfferAboveYourMaximumPrice } = this.state;
    if (extremeSectionOfferAboveYourMaximumPrice === value) {
      return className + ' active';
    } else {
      return className;
    }
  }

  getActiveClassOnlySeller = (value, className) => {
    const { extremeSectionOnlySeller } = this.state;
    if (extremeSectionOnlySeller === value) {
      return className + ' active';
    } else {
      return className;
    }
  }

  resetFormState = () => {
    this.setState({
      currentStep: 0,
      strategyType: 'onlyBuyBox',
      extremeSectionNoCompetitor: 'byCompetition',
      extremeSectionOfferBelowYourMinimumPrice: 'byCompetition',
      extremeSectionOfferAboveYourMaximumPrice: 'dontReprice',
      extremeSectionOnlySeller: 'setMaximum',
      competeDifferentlyWithAmazon: false,
      assignAllProduct: false,
      competeDifferentlyWithFBA: false,
      competeDifferentlyWithFBM: false,
      defaultCompetitorFieldFlag: true,
      amazonCompetitorFieldFlag: true,
      fbaCompetitorFieldFlag: true,
      fbmCompetitorFieldFlag: true,
      acquiredBuyBoxFieldFlag: true,
      extremeSectionNoCompetitorFieldFlag: true,
      extremeSectionBelowMinimumPriceFieldFlag: true,
      extremeSectionAboveMaximumPriceFieldFlag: true,
      profitType: 'manualPricing',
      // Error Flags
      strategyNameError: false,
      inputDefaultCompetitorError: false,
      inputAmazonCompetitorError: false,
      inputFBACompetitorError: false,
      inputFBMCompetitorError: false,
      inputNoCompititorError: false,
      inputBelowMinimumError: false,
      inputAboveMaximumError: false,
      inputAccuiredBuyBoxError: false,
    });
  }

  handleUpdate = (e) => {
    e.preventDefault();
    // const isStep5Valid = this.onStep5();
    // if (isStep5Valid) {
    this.setState({ disableDone: true });

    const { form, updateStrategy } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const modifiedValues = this.prepareValuesForHashGenerator(values);
        const hashForBackend = this.generateHashForBackend(modifiedValues);
        loading = true;

        updateStrategy(hashForBackend)
          .then((move) => {
            this.setState({ disableDone: false });
            if (move.type != 'UPDATE_STRATEGY_FAILED') {
              window.location.assign('/react/reprice/strategies');
              // form.resetFields();
              // this.resetFormState();
            }
            else {
              loading = false;
              this.setState((state) => ({ ...state }));
            }

          })
          .catch(() => {
            this.setState({ disableDone: false });
          });
      }
    });
    // }
  }

  handleSubmit = (e) => {
    e.preventDefault();

    this.setState({ disableDone: true });
    // const isStep5Valid = this.onStep5();
    // if (isStep5Valid) {
    const { form } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const modifiedValues = this.prepareValuesForHashGenerator(values);
        const hashForBackend = this.generateHashForBackend(modifiedValues);
        loading = true;

        this.props.addStrategy(hashForBackend)
          .then((move) => {
            this.setState({ disableDone: false });
            if (move.type !== 'ADD_STRATEGY_FAILED') {
              window.location.assign('/react/reprice/strategies');
              // form.resetFields();
              // this.resetFormState();
            } else {
              loading = false;
            }
          })
          .catch(() => {
            this.setState({ disableDone: false });
          });
      } else {
        console.log(err);
      }
    });
    // }
  }

  calculateMinMaxByFixedProfit = ({ operator, minimumProfit, maximumProfit, costPrice }) => {
    let minimumPrice = null;
    let maximumPrice = null;

    if (operator === '$') {
      minimumPrice = (costPrice + minimumProfit);
      maximumPrice = (costPrice + maximumProfit);
    } else {
      minimumPrice = costPrice + (costPrice * minimumProfit * 0.01);
      maximumPrice = costPrice + (costPrice * maximumProfit * 0.01);
    }

    return {
      minimumSellPrice: round(minimumPrice, 2),
      maximumSellPrice: round(maximumPrice, 2)
    };
  }
  x
  calculateMinMaxByProfitMargin = ({ operator, minimumProfit, maximumProfit, costPrice, fee }) => {
    let { feePercentage } = fee;
    feePercentage = (feePercentage * 0.01);

    const { otherFees, monthlyStorageFeeOct, monthlyStorageFeeJan } = fee;

    let monthlyStorageFee = null;
    const currentMonth = moment().month() + 1;
    if (MONTHLY_STORAGE_FEE.JAN_SEP.includes(currentMonth)) {
      monthlyStorageFee = monthlyStorageFeeJan;
    } else {
      monthlyStorageFee = monthlyStorageFeeOct;
    }
    monthlyStorageFee = (monthlyStorageFee || 0);

    let minimumPrice = null;
    let maximumPrice = null;
    if (operator === '$') {
      minimumPrice = (costPrice + otherFees + monthlyStorageFee + minimumProfit) / (1 - feePercentage);
      maximumPrice = (costPrice + otherFees + monthlyStorageFee + maximumProfit) / (1 - feePercentage);
    } else {
      minimumProfit = (minimumProfit * 0.01);
      maximumProfit = (maximumProfit * 0.01);

      minimumPrice = (costPrice + otherFees + monthlyStorageFee) / (1 - feePercentage - minimumProfit);
      maximumPrice = (costPrice + otherFees + monthlyStorageFee) / (1 - feePercentage - maximumProfit);
    }

    return {
      minimumSellPrice: round(minimumPrice, 2),
      maximumSellPrice: round(maximumPrice, 2)
    };
  }

  calculateMinMaxByROI = ({ operator, minimumProfit, maximumProfit, costPrice, fee }) => {
    let { feePercentage } = fee;
    feePercentage = (feePercentage * 0.01);

    const { otherFees, monthlyStorageFeeOct, monthlyStorageFeeJan } = fee;

    let monthlyStorageFee = null;
    const currentMonth = moment().month() + 1;
    if (MONTHLY_STORAGE_FEE.JAN_SEP.includes(currentMonth)) {
      monthlyStorageFee = monthlyStorageFeeJan;
    } else {
      monthlyStorageFee = monthlyStorageFeeOct;
    }
    monthlyStorageFee = (monthlyStorageFee || 0);

    let minimumPrice = null;
    let maximumPrice = null;
    if (operator === '%') {
      minimumProfit = (minimumProfit * costPrice * 0.01);
      maximumProfit = (maximumProfit * costPrice * 0.01);
    }

    minimumPrice = (costPrice + otherFees + monthlyStorageFee + minimumProfit) / (1 - feePercentage);
    maximumPrice = (costPrice + otherFees + monthlyStorageFee + maximumProfit) / (1 - feePercentage);

    return {
      minimumSellPrice: round(minimumPrice, 2),
      maximumSellPrice: round(maximumPrice, 2)
    };
  }

  handleMinMaxPriceCalculation = () => {
    const isValid = this.onStep5CalculateStats;
    if (isValid) {
      let minMaxParams = {
        operator: '%',
        minimumProfit: null,
        maximumProfit: null,
        fixedFee: null
      }
      this.props.form.validateFieldsAndScroll(['fixedFee', 'minimumProfit', 'maximumProfit'], (err, values) => {
        minMaxParams.minimumProfit = parseFloat(values.minimumProfit);
        minMaxParams.maximumProfit = parseFloat(values.maximumProfit);
        minMaxParams.fixedFee = parseFloat(values.fixedFee);
      });
      const { productForMinMaxPricing } = this.props.Strategies;
      let { costPrice, bundleQuantity, fee } = productForMinMaxPricing;
      costPrice = (costPrice * (bundleQuantity || 1)); //Bundle Cost
      costPrice = costPrice + (minMaxParams.fixedFee || 0); //Bundle Cost + Fixed Fees
      let result = {};

      switch (this.state.profitType) {
        case 'roiPercentage':
          result = this.calculateMinMaxByROI({
            ...minMaxParams,
            costPrice,
            fee
          });
          break;

        case 'profitMargin':
          result = this.calculateMinMaxByProfitMargin({
            ...minMaxParams,
            costPrice,
            fee
          });
          break;

        case 'fixedProfit':
          result = this.calculateMinMaxByFixedProfit({
            ...minMaxParams,
            costPrice
          });
          break;
      }
      const { minimumSellPrice, maximumSellPrice } = result;
      this.setState({ minimumSellPrice, maximumSellPrice });
    }
  }

  step1To2 = () => {
    const { currentStep } = this.state;
    const { form } = this.props;
    form.validateFieldsAndScroll(['strategyName'], (err, values) => {
      if (!err) {
        this.setState({ currentStep: currentStep + 1, strategyNameError: false });
      } else {
        const errorFields = Object.keys(err);
        if (errorFields.includes('strategyName')) this.setState({ strategyNameError: true });
      }
    });
  }

  step2To3 = () => {
    const { currentStep } = this.state;
    if (this.state.strategyType !== null) {
      if (['binarySearch', 'algVersionII'].includes(this.state.strategyType)) {
        this.setState({ currentStep: currentStep + 3 })
      }
      else {
        this.setState({ currentStep: currentStep + 1 });
      }
    }
  }

  step3To4 = () => {
    const { currentStep } = this.state;
    const { form } = this.props;
    form.validateFieldsAndScroll([
      'defaultRepricingValue',
      'amazonRepricingValue',
      'fbaRepricingValue',
      'fbmRepricingValue',
      'noCompetitorPriceValue',
      'offerBelowYourMinimumPriceValue',
      'offerAboveYourMaximumPriceValue'
    ], (err, values) => {
      if (!err) {
        this.setState({
          currentStep: currentStep + 1,
          strategyNameError: false,
          inputDefaultCompetitorError: false,
          inputAmazonCompetitorError: false,
          inputFBACompetitorError: false,
          inputFBMCompetitorError: false,
          inputNoCompititorError: false,
          inputBelowMinimumError: false,
          inputAboveMaximumError: false,
        });
      } else {
        const errorFields = Object.keys(err);
        if (errorFields.includes('defaultRepricingValue')) this.setState({ inputDefaultCompetitorError: true });
        if (errorFields.includes('amazonRepricingValue')) this.setState({ inputAmazonCompetitorError: true });
        if (errorFields.includes('fbaRepricingValue')) this.setState({ inputFBACompetitorError: true });
        if (errorFields.includes('fbmRepricingValue')) this.setState({ inputFBMCompetitorError: true });
        if (errorFields.includes('noCompetitorPriceValue')) this.setState({ inputNoCompititorError: true });
        if (errorFields.includes('offerBelowYourMinimumPriceValue')) this.setState({ inputBelowMinimumError: true });
        if (errorFields.includes('offerAboveYourMaximumPriceValue')) this.setState({ inputAboveMaximumError: true });
      }
    });
  }

  step4To5 = () => {
    const { currentStep } = this.state;
    const { form } = this.props;
    form.validateFieldsAndScroll(['noOfferBelowEqualToBuyBoxValue'], (err, values) => {
      if (!err) {
        this.setState({
          currentStep: currentStep + 1,
          inputAccuiredBuyBoxError: false,
        });
      } else {
        const errorFields = Object.keys(err);
        if (errorFields.includes('noOfferBelowEqualToBuyBoxValue')) this.setState({ inputAccuiredBuyBoxError: true });
      }
    });
  }

  step5To6 = () => {
    this.setState({ inputFixedFeeError: false, inputMaximumProfitError: false, inputMinimumProfitError: false });
    const { currentStep, profitType } = this.state;
    if (profitType !== null) {
      if (this.state.profitType === 'manualPricing') {
        this.setState({ currentStep: currentStep + 1 });
      }
      const { form } = this.props;
      form.validateFieldsAndScroll(['fixedFee', 'minimumProfit', 'maximumProfit'], (err, values) => {
        if (!err) {
          let { minimumProfit, maximumProfit } = values;

          minimumProfit = minimumProfit && parseFloat(minimumProfit);
          maximumProfit = maximumProfit && parseFloat(maximumProfit);

          if (minimumProfit === 0 || maximumProfit === 0) {
            if (minimumProfit === 0 || minimumProfit > maximumProfit) {
              this.setState({ inputMinimumProfitError: true });
            }
            if (maximumProfit === 0 || minimumProfit > maximumProfit) {
              this.setState({ inputMaximumProfitError: true });
            }
          } else if (minimumProfit > maximumProfit) {
            this.setState({ inputMinimumProfitError: true, inputMaximumProfitError: true });
          } else {
            this.setState({
              inputFixedFeeError: false,
              inputMinimumProfitError: false,
              inputMaximumProfitError: false,
            });
            this.setState({ currentStep: currentStep + 1 });
          }
        } else {
          const errorFields = Object.keys(err);
          if (errorFields.includes('fixedFee')) this.setState({ inputFixedFeeError: true });
          if (errorFields.includes('minimumProfit')) this.setState({ inputMinimumProfitError: true });
          if (errorFields.includes('maximumProfit')) this.setState({ inputMaximumProfitError: true });
        }
      });
    }
  }

  onStep5CalculateStats = () => {
    let errorFlag = false;
    if (this.state.profitType !== null) {
      if (this.state.profitType === 'manualPricing') return true;
      const { form } = this.props;
      form.validateFieldsAndScroll(['fixedFee', 'minimumProfit', 'maximumProfit'], (err, values) => {
        if (!err) {
          const { minimumProfit, maximumProfit } = values;

          minimumProfit = minimumProfit && parseFloat(minimumProfit);
          maximumProfit = maximumProfit && parseFloat(maximumProfit);

          if (minimumProfit === 0 || maximumProfit === 0) {
            if (minimumProfit === 0 || minimumProfit > maximumProfit) {
              this.setState({ inputMinimumProfitError: true });
              errorFlag = true;
            }
            if (maximumProfit === 0 || minimumProfit > maximumProfit) {
              this.setState({ inputMaximumProfitError: true });
              errorFlag = true;
            }
          } else if (minimumProfit > maximumProfit) {
            this.setState({ inputMinimumProfitError: true, inputMaximumProfitError: true });
            errorFlag = true;
          } else {
            this.setState({
              inputFixedFeeError: false,
              inputMinimumProfitError: false,
              inputMaximumProfitError: false,
            });
            errorFlag = false;
          }
        } else {
          const errorFields = Object.keys(err);
          if (errorFields.includes('fixedFee')) this.setState({ inputFixedFeeError: true });
          if (errorFields.includes('minimumProfit')) this.setState({ inputMinimumProfitError: true });
          if (errorFields.includes('maximumProfit')) this.setState({ inputMaximumProfitError: true });
          errorFlag = true;
        }
      });
    } else {
      return false;
    }
    return !errorFlag;
  }

  render() {
    const { getFieldDecorator } = this.props.form;
    const { currentStep, profitType, strategyType, showSyncSpin, disableDone, fetchingStrategy } = this.state;
    const activeBoxStyle = { border: '1px solid #39CCFC', boxShadow: '3px 3px 10px #39CCFC' };

    return (
      <div style={{ height: '100%', overflowY: 'auto' }}>
        <Spin
          style={{ color: 'red', fontSize: 16 }}
          tip="We are setting up Repricer's Data. It may take up to 30 minutes. Please come back later."
          spinning={showSyncSpin}
          indicator={<div style={{ margin: '-60px' }} ><Icon type="info-circle" style={{ fontSize: 60, color: 'red' }} /></div>}
        >
          <div style={{ height: '100%' }}>
            <Spin spinning={this.state.allShown || loading} tip="Loading..." indicator={<Icon type="loading" style={{ fontSize: 24 }} spin />}>
              <PageHeader
                style={{ height: '54px' }}
                title='Strategy'
                onBack={() => window.history.back()}
              />
              <Card>
                <div>
                  <Steps>
                    <Step status={this.getStepState(0)} />
                    <Step status={this.getStepState(1)} />
                    {!['binarySearch', 'algVersionII'].includes(this.state.strategyType)
                      && <Step status={this.getStepState(2)} />}

                    {!['binarySearch', 'algVersionII'].includes(this.state.strategyType)
                      && <Step status={this.getStepState(3)} />}
                    <Step status={this.getStepState(4)} />
                    <Step status={this.getStepState(5)} />
                  </Steps>
                  {/* 
              <div className="steps complete">1</div>
              <div className="steps active">2</div>
              <div className="steps">3</div>
              <div className="steps">4</div>
              <div className="steps">5</div>
               */}
                </div>
              </Card>
              <Spin spinning={fetchingStrategy} tip="Loading ...">
              <div style={{ height: 'calc(100% - 138px)', textAlign: 'center' }}>
                <div id="page-content-wrapper">
                  <div className="main-content">

                    <div className="step-1" style={(currentStep === 0 || this.state.allShown) ? {} : { display: 'none' }}>
                      <div className="main-icon">
                        <img src={require("../../../../assets/images/repricer/strategy-icon.svg")} alt="Strategy Name" />
                      </div>
                      <div className="icon-title pb-4">What’s your strategy name?</div>
                      <div className="content-wrapper">
                        <div className="grey-section">
                          {getFieldDecorator('strategyName', {
                            rules: [
                              {
                                required: true,
                                message: 'Please input Strategy Name!',
                              }
                            ],
                            initialValue: ''
                          })(<input type="text" className="form-control input-error" id="" placeholder="Strategy Name" style={this.state.strategyNameError ? { border: '1px solid red', color: 'black' } : { color: 'black' }} /*ref={this.strategyNameRef}*/ />)}
                        </div>
                        <div className="btn-section">
                          <a href="#" className="btn btn-primary" onClick={() => this.step1To2()}>Continue</a>
                        </div>
                      </div>
                    </div>

                    <div className="step-2" style={(currentStep === 1 || this.state.allShown) ? {} : { display: 'none' }}>
                      <div className="main-icon">
                        <img src={require("../../../../assets/images/repricer/strategy-selection.svg")} alt="Strategy Selection" />
                      </div>
                      <div className="icon-title">Let's Select Strategy to Get You Win</div>
                      <div className="description">
                        Select any of these prepared special for you strategies to compare against vendors.
                        Optionally, you can define minimum and maximum price for listings assigned to this strategy.
                  </div>
                      <div className="let-thumbnail">
                        <div className="box-section">
                          <div className="wrap ML">
                            <div className="top-title" style={{ color: 'black' }}>OUR RECOMENDATION</div>
                            <div className="box" onClick={() => this.setState({ strategyType: 'binarySearch' })} style={(strategyType === 'binarySearch') ? activeBoxStyle : {}} >
                              <div className="icon"><img src={require("../../../../assets/images/repricer/ML.svg")} /></div>
                              <div className="text-wrapper" style={{ opacity: 1 }}>
                                <div className="title">Machine Learning (Aggressive)</div>
                                <div className="sub-heading">The algorithm will go aggressively down to a minimum price to achieve buy box and then in minimal steps will reach the highest profitable point.</div>
                              </div>
                            </div>
                          </div>
                          <div className="wrap FV">
                            <div className="top-title" style={{ color: 'black' }}>Best Choice</div>
                            <div className="box" onClick={() => this.setState({ strategyType: 'algVersionII' })} style={(strategyType === 'algVersionII') ? activeBoxStyle : {}} >
                              <div className="icon"><img src={require("../../../../assets/images/repricer/FV.svg")} /></div>
                              <div className="text-wrapper">
                                <div className="title">Machine Learning</div>
                                <div className="sub-heading">The algorithm will keep going down by a percentage of price until to achieve a buy box and then keep raising once have a buy box</div>
                              </div>
                            </div>
                          </div>
                          <div className="wrap BB">
                            <div className="top-title">CUSTOMERS SELECTION</div>
                            <div className="box" onClick={() => this.setState({ strategyType: 'onlyBuyBox' })} style={(strategyType === 'onlyBuyBox') ? activeBoxStyle : {}} >
                              <div className="icon"><img src={require("../../../../assets/images/repricer/BB.svg")} /></div>
                              <div className="text-wrapper">
                                <div className="title">Buy Box Strategy</div>
                                <div className="sub-heading"> Direct Buy Box Competition</div>
                              </div>
                            </div>
                          </div>
                          <div className="wrap LP">
                            <div className="top-title">CUSTOMERS SELECTION</div>
                            <div className="top-title d-none d-lg-block"></div>
                            <div className="box" onClick={() => this.setState({ strategyType: 'onlyLowest' })} style={(strategyType === 'onlyLowest') ? activeBoxStyle : {}}>
                              <div className="icon"><img src={require("../../../../assets/images/repricer/LP.svg")} /></div>
                              <div className="text-wrapper">
                                <div className="title">Low Price</div>
                                <div className="sub-heading">Competition with Cheapest Products</div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="btn-section">
                          <a href="#" className="btn btn-outline-info" onClick={() => this.setState({ currentStep: currentStep - 1 })}>Go back</a>
                          <a href="#" className="btn btn-primary" onClick={() => this.step2To3()}>Continue</a>
                        </div>
                      </div>
                    </div>

                    <div className="step-3" style={(currentStep === 2 || this.state.allShown) ? {} : { display: 'none' }}>
                      <div className="main-icon">
                        <img src={require("../../../../assets/images/repricer/startegy-box.svg")} alt="Strategy Box" />
                      </div>
                      <div className="icon-title">Customize your strategy for the Buy Box</div>
                      <div className="description">
                        Edit your settings to allow Sales.Support to get in the Buy Box.
                  </div>
                      <div className="content-wrapper">
                        <div className="grey-section">
                          <form action="" className='form' style={{ textAlign: 'left' }} >
                            <label htmlFor="">Price against the competitor</label>
                            <div className="select-wrapper">
                              {getFieldDecorator('defaultRepricingStrategy', {
                                initialValue: '-',
                              })(
                                <Select getPopupContainer={trigger => trigger.parentNode} onChange={(value) => this.setState({ defaultCompetitorFieldFlag: (value === '=') ? false : true })}>
                                  <Option value="+" key="+">Price Above</Option>
                                  <Option value="-" key="-">Price Below</Option>
                                  <Option value="=" key="=">Price Match</Option>
                                </Select>
                              )}
                              <div className="dollor-drop" style={this.state.defaultCompetitorFieldFlag ? {} : { display: 'none' }}>
                                <div className="price-select">
                                  {getFieldDecorator('defaultRepricingUnit', {
                                    initialValue: '$',
                                  })(
                                    <select className="selectpicker" style={{ display: 'flex !important' }} >
                                      <option value="$">$</option>
                                      <option value="%">%</option>
                                    </select>
                                  )}
                                </div>
                                <div className="form-group">
                                  {getFieldDecorator('defaultRepricingValue', {
                                    rules: [{
                                      required: true,
                                      //   validator: this.isNumberValidator,
                                    }],
                                    initialValue: 0.01
                                  })(
                                    <input type="number" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" style={this.state.inputDefaultCompetitorError ? { border: '1px solid red', color: 'black' } : { color: 'black' }} />
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="price-differntly-wrapper">
                              <div className="price-toggle">
                                <div className="price-tile">Price differently against Amazon</div>
                                <Switch checked={this.state.competeDifferentlyWithAmazon} onChange={(value) => this.setState({ competeDifferentlyWithAmazon: value })} />
                              </div>
                            </div>
                            <div className="select-wrapper" style={this.state.competeDifferentlyWithAmazon ? {} : { display: 'none' }}>
                              {getFieldDecorator('amazonRepricingStrategy', {
                                initialValue: '-',
                              })(
                                <Select getPopupContainer={trigger => trigger.parentNode} onChange={(value) => this.setState({ amazonCompetitorFieldFlag: (value === '=') ? false : true })}>
                                  <Option value="+" key="+">Price Above</Option>
                                  <Option value="-" key="-">Price Below</Option>
                                  <Option value="=" key="=">Price Match</Option>
                                </Select>
                              )}
                              <div className="dollor-drop" style={this.state.amazonCompetitorFieldFlag ? {} : { display: 'none' }}>
                                <div className="price-select">
                                  {getFieldDecorator('amazonRepricingUnit', {
                                    initialValue: '$',
                                  })(
                                    <select className="selectpicker">
                                      <option value="$">$</option>
                                      <option value="%">%</option>
                                    </select>
                                  )}
                                </div>
                                <div className="form-group">
                                  {getFieldDecorator('amazonRepricingValue', {
                                    rules: [{
                                      required: true,
                                      //   validator: this.isNumberValidator,
                                    }],
                                    initialValue: 0.01
                                  })(
                                    <input type="number" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" style={this.state.inputAmazonCompetitorError ? { border: '1px solid red', color: 'black' } : { color: 'black' }} />
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="price-differntly-wrapper">
                              <div className="price-toggle">
                                <div className="price-tile">Price differently against FBA</div>
                                <Switch checked={this.state.competeDifferentlyWithFBA} onChange={(value) => this.setState({ competeDifferentlyWithFBA: value })} />
                              </div>
                            </div>
                            <div className="select-wrapper" style={this.state.competeDifferentlyWithFBA ? {} : { display: 'none' }}>
                              {getFieldDecorator('fbaRepricingStrategy', {
                                initialValue: '-',
                              })(
                                <Select getPopupContainer={trigger => trigger.parentNode} onChange={(value) => this.setState({ fbaCompetitorFieldFlag: (value === '=') ? false : true })}>
                                  <Option value="+" key="+">Price Above</Option>
                                  <Option value="-" key="-">Price Below</Option>
                                  <Option value="=" key="=">Price Match</Option>
                                </Select>
                              )}
                              <div className="dollor-drop" style={this.state.fbaCompetitorFieldFlag ? {} : { display: 'none' }}>
                                <div className="price-select">
                                  {getFieldDecorator('fbaRepricingUnit', {
                                    initialValue: '$',
                                  })(
                                    <select className="selectpicker">
                                      <option value="$">$</option>
                                      <option value="%">%</option>
                                    </select>
                                  )}
                                </div>
                                <div className="form-group">
                                  {getFieldDecorator('fbaRepricingValue', {
                                    rules: [{
                                      required: true,
                                      //   validator: this.isNumberValidator,
                                    }],
                                    initialValue: 0.01
                                  })(
                                    <input type="number" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" style={this.state.inputFBACompetitorError ? { border: '1px solid red', color: 'black' } : { color: 'black' }} />
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="price-differntly-wrapper">
                              <div className="price-toggle">
                                <div className="price-tile">Price differently against FBM</div>
                                <Switch checked={this.state.competeDifferentlyWithFBM} onChange={(value) => this.setState({ competeDifferentlyWithFBM: value })} />
                              </div>
                            </div>
                            <div className="select-wrapper" style={this.state.competeDifferentlyWithFBM ? {} : { display: 'none' }}>
                              {getFieldDecorator('fbmRepricingStrategy', {
                                initialValue: '-',
                              })(
                                <Select getPopupContainer={trigger => trigger.parentNode} onChange={(value) => this.setState({ fbmCompetitorFieldFlag: (value === '=') ? false : true })}>
                                  <Option value="+" key="+">Price Above</Option>
                                  <Option value="-" key="-">Price Below</Option>
                                  <Option value="=" key="=">Price Match</Option>
                                </Select>
                              )}
                              <div className="dollor-drop" style={this.state.fbmCompetitorFieldFlag ? {} : { display: 'none' }}>
                                <div className="price-select">
                                  {getFieldDecorator('fbmRepricingUnit', {
                                    initialValue: '$',
                                  })(
                                    <select className="selectpicker">
                                      <option value="$">$</option>
                                      <option value="%">%</option>
                                    </select>
                                  )}
                                </div>
                                <div className="form-group">
                                  {getFieldDecorator('fbmRepricingValue', {
                                    rules: [{
                                      required: true,
                                      // validator: this.isNumberValidator,
                                    }],
                                    initialValue: 0.01
                                  })(
                                    <input type="number" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" style={this.state.inputFBMCompetitorError ? { border: '1px solid red', color: 'black' } : { color: 'black' }} />
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="set-price-section">
                              <label htmlFor="">Set price if there is no competitor</label>
                              <div className="choose-price">
                                {/* <div onClick={()=>this.setState({ extremeSectionNoCompetitor: '' })} className="min brdr">Min</div> */}
                                <div onClick={() => this.setState({ extremeSectionNoCompetitor: 'setMaximum' })} className={this.getActiveClassNoCompetitor('setMaximum', 'max brdr')}>Max</div>
                                <div onClick={() => this.setState({ extremeSectionNoCompetitor: 'dontReprice' })} className={this.getActiveClassNoCompetitor('dontReprice', 'reprice brdr')}>Don't reprice</div>
                                <div onClick={() => this.setState({ extremeSectionNoCompetitor: 'byCompetition' })} className={this.getActiveClassNoCompetitor('byCompetition', 'customize brdr')}>Customize</div>
                              </div>
                            </div>

                            <div className="set-to-section" style={this.state.extremeSectionNoCompetitor !== 'byCompetition' ? { display: 'none' } : {}}>
                              <label htmlFor="">Set price to competition above your minimum price</label>
                              <div className="select-wrapper">
                                {getFieldDecorator('noCompetitorPriceStrategy', {
                                  initialValue: '-',
                                })(
                                  <Select getPopupContainer={trigger => trigger.parentNode} onChange={(value) => this.setState({ extremeSectionNoCompetitorFieldFlag: (value === '=') ? false : true })}>
                                    <Option value="+" key="+">Price Above</Option>
                                    <Option value="-" key="-">Price Below</Option>
                                    <Option value="=" key="=">Price Match</Option>
                                  </Select>
                                )}
                                <div className="dollor-drop" style={this.state.extremeSectionNoCompetitorFieldFlag ? {} : { display: 'none' }}>
                                  <div className="price-select">
                                    {getFieldDecorator('noCompetitorPriceUnit', {
                                      initialValue: '$',
                                    })(
                                      <select className="selectpicker">
                                        <option value="$">$</option>
                                        <option value="%">%</option>
                                      </select>
                                    )}
                                  </div>
                                  <div className="form-group">
                                    {getFieldDecorator('noCompetitorPriceValue', {
                                      rules: [{
                                        required: true,
                                        // validator: this.isNumberValidator,
                                      }],
                                      initialValue: 0.01
                                    })(
                                      <input type="number" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" style={this.state.inputNoCompititorError ? { border: '1px solid red', color: 'black' } : { color: 'black' }} />
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Below your minimum price section */}
                            <div className="set-price-section">
                              <label htmlFor="">If the competition is below your minimum price</label>
                              <div className="choose-price">
                                <div onClick={() => this.setState({ extremeSectionOfferBelowYourMinimumPrice: 'setMinimum' })} className={this.getActiveClassOfferBelowYourMinimumPrice('setMinimum', 'max brdr')}>Use Minimum</div>
                                <div onClick={() => this.setState({ extremeSectionOfferBelowYourMinimumPrice: 'dontReprice' })} className={this.getActiveClassOfferBelowYourMinimumPrice('dontReprice', 'reprice brdr')}>Don't reprice</div>
                                <div onClick={() => this.setState({ extremeSectionOfferBelowYourMinimumPrice: 'byCompetition' })} className={this.getActiveClassOfferBelowYourMinimumPrice('byCompetition', 'customize brdr')}>Customize</div>
                              </div>
                            </div>

                            <div className="set-to-section" style={this.state.extremeSectionOfferBelowYourMinimumPrice !== 'byCompetition' ? { display: 'none' } : {}}>
                              <label htmlFor="">Set price to competition above your minimum price</label>
                              <div className="select-wrapper">
                                {getFieldDecorator('offerBelowYourMinimumPriceStrategy', {
                                  initialValue: '-',
                                })(
                                  <Select getPopupContainer={trigger => trigger.parentNode} onChange={(value) => this.setState({ extremeSectionBelowMinimumPriceFieldFlag: (value === '=') ? false : true })}>
                                    <Option value="+" key="+">Price Above</Option>
                                    <Option value="-" key="-">Price Below</Option>
                                    <Option value="=" key="=">Price Match</Option>
                                  </Select>
                                )}
                                <div className="dollor-drop" style={this.state.extremeSectionBelowMinimumPriceFieldFlag ? {} : { display: 'none' }}>
                                  <div className="price-select">
                                    {getFieldDecorator('offerBelowYourMinimumPriceUnit', {
                                      initialValue: '$',
                                    })(
                                      <select className="selectpicker">
                                        <option value="$">$</option>
                                        <option value="%">%</option>
                                      </select>
                                    )}
                                  </div>
                                  <div className="form-group">
                                    {getFieldDecorator('offerBelowYourMinimumPriceValue', {
                                      rules: [{
                                        required: true,
                                        // validator: this.isNumberValidator,
                                      }],
                                      initialValue: 0.01
                                    })(
                                      <input type="number" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" style={this.state.inputBelowMinimumError ? { border: '1px solid red', color: 'black' } : { color: 'black' }} />
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Above maximum price section */}
                            <div className="set-price-section">
                              <label htmlFor="">If the competition above your maximum price</label>
                              <div className="choose-price">
                                <div onClick={() => this.setState({ extremeSectionOfferAboveYourMaximumPrice: 'setMaximum' })} className={this.getActiveClassOfferAboveYourMaximumPrice('setMaximum', 'max brdr')}>Use Maximum</div>
                                <div onClick={() => this.setState({ extremeSectionOfferAboveYourMaximumPrice: 'dontReprice' })} className={this.getActiveClassOfferAboveYourMaximumPrice('dontReprice', 'reprice brdr')}>Don't reprice</div>
                                <div onClick={() => this.setState({ extremeSectionOfferAboveYourMaximumPrice: 'byCompetition' })} className={this.getActiveClassOfferAboveYourMaximumPrice('byCompetition', 'customize brdr')}>Customize</div>
                              </div>
                            </div>

                            <div className="set-to-section" style={this.state.extremeSectionOfferAboveYourMaximumPrice !== 'byCompetition' ? { display: 'none' } : {}}>
                              <label htmlFor="">Set price to competition below your maximum price</label>
                              <div className="select-wrapper">
                                {getFieldDecorator('offerAboveYourMaximumPriceStrategy', {
                                  initialValue: '-',
                                })(
                                  <Select getPopupContainer={trigger => trigger.parentNode} onChange={(value) => this.setState({ extremeSectionAboveMaximumPriceFieldFlag: (value === '=') ? false : true })}>
                                    <Option value="+" key="+">Price Above</Option>
                                    <Option value="-" key="-">Price Below</Option>
                                    <Option value="=" key="=">Price Match</Option>
                                  </Select>
                                )}
                                <div className="dollor-drop" style={this.state.extremeSectionAboveMaximumPriceFieldFlag ? {} : { display: 'none' }}>
                                  <div className="price-select">
                                    {getFieldDecorator('offerAboveYourMaximumPriceUnit', {
                                      initialValue: '$',
                                    })(
                                      <select className="selectpicker">
                                        <option value="$">$</option>
                                        <option value="%">%</option>
                                      </select>
                                    )}
                                  </div>
                                  <div className="form-group">
                                    {getFieldDecorator('offerAboveYourMaximumPriceValue', {
                                      rules: [{
                                        required: true,
                                        // validator: this.isNumberValidator,
                                      }],
                                      initialValue: 0.01
                                    })(
                                      <input type="number" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" style={this.state.inputAboveMaximumError ? { border: '1px solid red', color: 'black' } : { color: 'black' }} />
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="set-price-section">
                              <label htmlFor="">If You Are Only Seller</label> {/* If your price reaches your min price */}
                              <div className="choose-price">
                                <div onClick={() => this.setState({ extremeSectionOnlySeller: 'setMaximum' })} className={this.getActiveClassOnlySeller('setMaximum', 'max brdr')}>Set to Maximum</div>
                                <div onClick={() => this.setState({ extremeSectionOnlySeller: 'dontReprice' })} className={this.getActiveClassOnlySeller('dontReprice', 'reprice brdr')}>Don't reprice</div>
                              </div>
                            </div>

                            {/* <div className="price-differntly-wrapper pt-0">
                          <div className="price-toggle">
                            <div className="price-tile">Use max price when out of stock</div>
                            <div className="toggle-btn">
                              <label className="switch">
                                <input type="checkbox" checked />
                                <span className="slider round"></span>
                              </label>
                            </div>
                          </div>
                        </div> */}

                          </form>
                        </div>

                        <div className="btn-section">
                          <a href="#" className="btn btn-outline-info" onClick={() => this.setState({ currentStep: currentStep - 1 })}>Go back</a>
                          <a href="#" className="btn btn-primary" onClick={() => this.step3To4()}>Continue</a>
                        </div>

                      </div>
                    </div>

                    <div className="step-4" style={(currentStep === 3 || this.state.allShown) ? {} : { display: 'none' }}>
                      <div className="main-icon">
                        <img src={require("../../../../assets/images/repricer/maximize-icon.svg")} alt="Strategy Name" />
                      </div>
                      <div className="icon-title">Maximize your profit</div>
                      <div className="description">
                        We will maximize your profit in the Buy Box once you've won competition.
                  </div>
                      <div className="content-wrapper">
                        <form action="">
                          <div className="grey-section">
                            <label htmlFor="">When you've acquired the buy box, Set price to higher competition</label>
                            <div className="select-wrapper">
                              {getFieldDecorator('noOfferBelowEqualToBuyBoxStrategy', {
                                initialValue: '-',
                              })(
                                <Select getPopupContainer={trigger => trigger.parentNode} onChange={(value) => this.setState({ acquiredBuyBoxFieldFlag: (value === '=') ? false : true })}>
                                  <Option value="+" key="+">Price Above</Option>
                                  <Option value="-" key="-">Price Below</Option>
                                  <Option value="=" key="=">Price Match</Option>
                                </Select>
                              )}
                              <div className="dollor-drop" style={this.state.acquiredBuyBoxFieldFlag ? {} : { display: 'none' }}>
                                <div className="price-select">
                                  {getFieldDecorator('noOfferBelowEqualToBuyBoxUnit', {
                                    initialValue: '$',
                                  })(
                                    <select className="selectpicker">
                                      <option value="$">$</option>
                                      <option value="%">%</option>
                                    </select>
                                  )}
                                </div>
                                <div className="form-group">
                                  {getFieldDecorator('noOfferBelowEqualToBuyBoxValue', {
                                    rules: [{
                                      required: true,
                                      // validator: this.isNumberValidator,
                                    }],
                                    initialValue: 0.01
                                  })(
                                    <input type="number" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" style={this.state.inputAccuiredBuyBoxError ? { border: '1px solid red', color: 'black' } : { color: 'black' }} />
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </form>
                        <div className="btn-section">
                          <a href="#" className="btn btn-outline-info" onClick={() => this.setState({ currentStep: currentStep - 1 })}>GO BACK</a>
                          <a href="#" className="btn btn-primary" onClick={() => this.step4To5()}>Continue</a>
                        </div>
                      </div>
                    </div>

                    <div className="step-5" style={(currentStep === 4 || this.state.allShown) ? {} : { display: 'none' }}>
                      <div className="main-icon">
                        <img src={require("../../../../assets/images/repricer/min-max-icon.svg")} alt="Strategy Selection" />
                      </div>
                      <div className="icon-title">Minimum and Maximum Pricing</div>
                      <div className="description">
                        Strategy-wide min and max pricing, based on profit.
                  </div>
                      <div className="let-thumbnail">
                        <div className="box-section">
                          <div className="wrap ML">
                            <div className="box" onClick={() => this.setState({ profitType: 'manualPricing' })} style={(profitType === 'manualPricing') ? activeBoxStyle : {}}>
                              <div className="icon"><img src={require("../../../../assets/images/repricer/manual-icon.svg")} /></div>
                              <div className="text-wrapper">
                                <div className="sub-heading">Manual min/max for Listings</div>
                              </div>
                            </div>
                          </div>
                          <div className="wrap BB">
                            <div className="box" onClick={() => this.setState({ profitType: 'roiPercentage' })} style={(profitType === 'roiPercentage') ? activeBoxStyle : {}}>
                              <div className="icon"><img src={require("../../../../assets/images/repricer/investment-icon.svg")} /></div>
                              <div className="text-wrapper">
                                <div className="sub-heading">Return on Investment</div>
                              </div>
                            </div>
                          </div>
                          <div className="wrap FV">
                            <div className="box" onClick={() => this.setState({ profitType: 'profitMargin' })} style={(profitType === 'profitMargin') ? activeBoxStyle : {}}>
                              <div className="icon"><img src={require("../../../../assets/images/repricer/profit-icon.svg")} /></div>
                              <div className="text-wrapper">
                                <div className="sub-heading">Profit Margin</div>
                              </div>
                            </div>
                          </div>
                          <div className="wrap LP">
                            <div className="box" onClick={() => this.setState({ profitType: 'fixedProfit' })} style={(profitType === 'fixedProfit') ? activeBoxStyle : {}}>
                              <div className="icon"><img src={require("../../../../assets/images/repricer/amount-icon.svg")} /></div>
                              <div className="text-wrapper">
                                <div className="sub-heading">Fixed Amount of Profit</div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="progress-bar-section" style={(profitType === null) ? { display: 'none' } : {}}>
                          <div className="progress-alret" style={(profitType !== 'manualPricing') ? { display: 'none' } : {}}>
                            You'll have to manually specify the minimum and maximum prices for each listing under the Catalogs page.
                      </div>
                          <div className="bars-section pt-3" style={(profitType === 'manualPricing') ? { display: 'none' } : {}}>
                            <div className="min-max-section">
                              <div style={(profitType === 'manualPricing' || profitType === 'fixedProfit') ? { display: 'none' } : {}} >
                                {(profitType === 'profitMargin' || profitType === 'roiPercentage') ?
                                  <div>
                                    <label>Fixed Fee</label>
                                    <div className="input-group">
                                      {getFieldDecorator('fixedFee', {
                                        // rules: [{
                                        // required: true,
                                        // validator: this.isNumberValidator,
                                        // }],
                                        initialValue: ''
                                      })(
                                        <input type="number" className="form-control" name="" id="" aria-describedby="helpId" style={this.state.inputFixedFeeError ? { border: '1px solid red' } : {}} />
                                      )}
                                      <span className="input-group-append">$</span>
                                      {/* <span className="input-group-append">{(profitType === 'fixedProfit') ? '$' : '%'}</span> */}
                                    </div>
                                  </div> : null}
                              </div>
                              {/* </div>
                        <div className="min-max-section"> */}
                              {(profitType !== 'manualPricing') ?
                                <div>
                                  <label>{this.minMaxPricingLabel('Minimum')}</label>
                                  <div className="input-group">
                                    {getFieldDecorator('minimumProfit', {
                                      rules: [{
                                        required: true,
                                        // validator: this.isNumberValidator,
                                      }],
                                      initialValue: ''
                                    })(
                                      <input type="number" className="form-control" name="" id="" aria-describedby="helpId" style={this.state.inputMinimumProfitError ? { border: '1px solid red' } : {}} />
                                    )}
                                    <span className="input-group-append">%</span>
                                    {/* <span className="input-group-append">{(profitType === 'fixedProfit') ? '$' : '%'}</span> */}
                                  </div>
                                </div> : null}
                              {(profitType !== 'manualPricing') ?
                                <div>
                                  <label>{this.minMaxPricingLabel('Maximum')}</label>
                                  <div className="input-group">
                                    {getFieldDecorator('maximumProfit', {
                                      rules: [{
                                        required: true,
                                        // validator: this.isNumberValidator,
                                      }],
                                      initialValue: ''
                                    })(
                                      <input type="number" className="form-control" style={this.state.inputMaximumProfitError ? { border: '1px solid red' } : {}} />
                                    )}
                                    <span className="input-group-append">%</span>
                                    {/* <span className="input-group-append">{(profitType === 'fixedProfit') ? '$' : '%'}</span> */}
                                  </div>
                                </div> : null}
                            </div>

                            <div className="sample-calculation">

                              <div className="items-grid">
                                <div className="items-info">
                                  {/* <div><img src={require("../../../../assets/images/repricer/item.png")} alt="item" /></div> */}
                                  <div>
                                    <img
                                      style={{ width: '50px', height: '60' }}
                                      src={this.props.Strategies.productForMinMaxPricing ? `http://ecx.images-amazon.com/images/I/${this.props.Strategies.productForMinMaxPricing.imageUrl}` : require("../../../../assets/images/repricer/item.png")}
                                      alt="item"
                                    />
                                  </div>
                                  <div className="img-info">
                                    {this.props.Strategies.productForMinMaxPricing ? this.props.Strategies.productForMinMaxPricing.title : 'Title'}
                                    <div className="product"><b>Asin: </b>{this.props.Strategies.productForMinMaxPricing ? this.props.Strategies.productForMinMaxPricing.asin : 'ASIN'}</div>
                                    <div className="product"><b>Cost Price: </b>{this.props.Strategies.productForMinMaxPricing ? this.props.Strategies.productForMinMaxPricing.costPrice : 'Cost Price'}</div>
                                  </div>
                                </div>
                                <div className="reload-btn">
                                  <a href="#" onClick={() => this.handleMinMaxPriceCalculation()}>RELOAD</a>
                                </div>
                              </div>
                              <div className="sample-price-bar">
                                <div className="min-bar">
                                  <div className="progress-bar-warpper">
                                    <div className="progress-circle">
                                      <div className="barOverflow">
                                        <div className="bar" style={{ transform: `rotate(${((this.state.minimumSellPrice / 100) * 225) + 50}deg)` }}></div>
                                      </div>
                                      <div className="bottom-text">
                                        <span className="value">${this.state.minimumSellPrice}</span>
                                        <span>Sample Min Price</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="max-bar">
                                  <div className="progress-bar-warpper">
                                    <div className="progress-circle">
                                      <div className="barOverflow">
                                        <div className="bar orange" style={{ transform: `rotate(${((this.state.maximumSellPrice / 100) * 225) + 50}deg)` }}></div>
                                      </div>
                                      <div className="bottom-text">
                                        <span className="value orange">${this.state.maximumSellPrice}</span>
                                        <span>Sample Max Price</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="btn-section">
                          <a href="#" className="btn btn-outline-info" onClick={() => this.setState({ currentStep: ['binarySearch', 'algVersionII'].includes(this.state.strategyType) ? (currentStep - 3) : (currentStep - 1) })}>Go back</a>
                          <a href="#" className="btn btn-primary" onClick={() => this.step5To6()}>Continue</a>
                        </div>
                      </div>
                    </div>

                    <div className="step-4" style={(currentStep === 5 || this.state.allShown) ? {} : { display: 'none' }}>
                      <div className="main-icon">
                        <img src={require("../../../../assets/images/repricer/FV.svg")} alt="Assign Products" />
                      </div>
                      <div className="icon-title">Assign to Products</div>
                      <div className="description">
                        By checking below option, you are going to assign this strategy to all those products which have not been assigned any strategy yet.
                        </div>
                      <div className="content-wrapper">
                        <form action="">
                          <div className="grey-section">
                            <div className="price-differntly-wrapper">
                              <div className="price-toggle">
                                <div className="price-tile">Assign strategy to all remaining Products</div>
                                <Switch checked={this.state.assignAllProduct} onChange={(value) => this.setState({ assignAllProduct: value })} />
                              </div>
                            </div>
                          </div>
                        </form>
                        <div className="btn-section">
                          <a href="#" className="btn btn-outline-info" onClick={() => this.setState({ currentStep: currentStep - 1 })}>GO BACK</a>
                          {/* <a href="#" className="btn btn-primary" onClick={() => this.step4To5()}>Continue</a> */}
                          {(strategyID !== '+') ?
                            <a href="#" className={disableDone ? "btn btn-primary disabled" : "btn btn-primary"} onClick={(e) => this.handleUpdate(e)}>Update Startegy</a> :
                            <a href="#" className={disableDone ? "btn btn-primary disabled" : "btn btn-primary"} onClick={(e) => this.handleSubmit(e)}>Done!</a>
                          }
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              </Spin>
            </Spin>
          </div>
        </Spin>
      </div>
    );
  }
}

const WrappedForm = Form.create({ name: 'strategy' })(Grid);

export default WrappedForm;
