import React from 'react';
import { Tooltip, Icon, PageHeader, Input, Select, Switch, Button, Form, Divider, Card } from 'antd';

const { Option } = Select;

class Grid extends React.Component {
  state = {
    isViewing: false,
    // Competition Section
    competitionType: 'buyBoxThenLowest',
    // Particular Competitor Section
    competitorAmazonFlag: false,
    competitorFBAFlag: false,
    competitorFBMFlag: false,
    particularCompetitorSectionDefaultCompetitorFieldFlag: true,
    particularCompetitorSectionAmazonCompetitorFieldFlag: true,
    particularCompetitorSectionFBACompetitorFieldFlag: true,
    particularCompetitorSectionFBMCompetitorFieldFlag: true,
    // Buy Box Winner Section
    repricingFieldsInBuyboxWinnerSectionFlag: true,
    buyboxWinnerSectionAnyBuyboxOfferFieldFlag: false,
    buyboxWinnerSectionNoBuyboxOfferFieldFlag: true,
    // Exclude Seller Section
    excludeSellerSectionIfAmazon: false,
    excludeSellerSectionAmazonWarehouseDeals: false,
    excludeSellerSectionWithFreeShipping: false,
    excludeSellerSectionIgnoreBackordered: false,
    // Extremes Section
    extremesSectionOfferBelowMinimumPriceSetFlag: true,
    extremesSectionOfferBelowMinimumPriceFieldFlag: true,

    extremesSectionOfferAboveMaximumPriceSetFlag: false,
    extremesSectionOfferAboveMaximumPriceFieldFlag: true,

    extremesSectionNoCompetitorPriceSetFlag: true,
    extremesSectionNoCompetitorPriceFieldFlag: true
  }

  componentDidMount() {
    this.props.form.resetFields();
    this.resetFormState();
    if (this.props.Strategies.isViewing || this.props.Strategies.isEditing) {
      const generatedFieldsData = this.generateFieldsDataUsingHash(this.props.Strategies.hashToLoad);
      setTimeout(function () { this.props.form.setFieldsValue(generatedFieldsData) }.bind(this), 200);
    }
  }

  componentWillUnmount() {
    if (this.props.Strategies.isViewing) {
      this.props.setViewingFlag(false);
      this.props.loadHashToAddStrategyForm(null);
    } else if (this.props.Strategies.isEditing) {
      this.props.loadHashToAddStrategyForm(null);
      this.props.setEditStrategy(false);
    }
  }

  particularCompetitorSectionDefaultCompetitorFieldController = (option) => {
    if (option === '=') {
      this.setState({ particularCompetitorSectionDefaultCompetitorFieldFlag: false });
    } else {
      this.setState({ particularCompetitorSectionDefaultCompetitorFieldFlag: true });
    }
  }

  particularCompetitorSectionAmazonCompetitorFieldController = (option) => {
    if (option === '=') {
      this.setState({ particularCompetitorSectionAmazonCompetitorFieldFlag: false });
    } else {
      this.setState({ particularCompetitorSectionAmazonCompetitorFieldFlag: true });
    }
  }

  particularCompetitorSectionFBACompetitorFieldController = (option) => {
    if (option === '=') {
      this.setState({ particularCompetitorSectionFBACompetitorFieldFlag: false });
    } else {
      this.setState({ particularCompetitorSectionFBACompetitorFieldFlag: true });
    }
  }

  particularCompetitorSectionFBMCompetitorFieldController = (option) => {
    if (option === '=') {
      this.setState({ particularCompetitorSectionFBMCompetitorFieldFlag: false });
    } else {
      this.setState({ particularCompetitorSectionFBMCompetitorFieldFlag: true });
    }
  }

  checkToShowRepricingFieldsInBuyboxWinnerSection = (option) => {
    if (option === 'dontReprice') {
      this.setState({ repricingFieldsInBuyboxWinnerSectionFlag: false, buyboxWinnerSectionAnyBuyboxOfferFieldFlag: false, buyboxWinnerSectionNoBuyboxOfferFieldFlag: true });
    } else {
      this.setState({ repricingFieldsInBuyboxWinnerSectionFlag: true });
    }
  }

  buyboxWinnerSectionAnyBuyboxOfferFieldController = (option) => {
    if (option === 'dontReprice' || option === '=' || option === 'competeToHigherCompetition') {
      this.setState({ buyboxWinnerSectionAnyBuyboxOfferFieldFlag: false });
    } else {
      this.setState({ buyboxWinnerSectionAnyBuyboxOfferFieldFlag: true });
    }
  }

  buyboxWinnerSectionNoBuyboxOfferFieldController = (option) => {
    if (option === 'dontReprice' || option === '=' || option === 'competeToHigherCompetition') {
      this.setState({ buyboxWinnerSectionNoBuyboxOfferFieldFlag: false });
    } else {
      this.setState({ buyboxWinnerSectionNoBuyboxOfferFieldFlag: true });
    }
  }

  extremeSectionOfferBelowMinimumPrice = (option) => {
    if (option === 'byCompetition') {
      this.setState({ extremesSectionOfferBelowMinimumPriceSetFlag: true });
    } else {
      this.setState({ extremesSectionOfferBelowMinimumPriceSetFlag: false, extremesSectionOfferBelowMinimumPriceFieldFlag: true });
    }
  }

  extremesSectionOfferBelowMinimumPriceFieldController = (option) => {
    if (option === '=' || option === 'competeAccordingToCompetitor') {
      this.setState({ extremesSectionOfferBelowMinimumPriceFieldFlag: false });
    } else {
      this.setState({ extremesSectionOfferBelowMinimumPriceFieldFlag: true });
    }
  }

  extremeSectionOfferAboveMaximumPrice = (option) => {
    if (option === 'byCompetition') {
      this.setState({ extremesSectionOfferAboveMaximumPriceSetFlag: true });
    } else {
      this.setState({ extremesSectionOfferAboveMaximumPriceSetFlag: false, extremesSectionOfferAboveMaximumPriceFieldFlag: true });
    }
  }

  extremesSectionOfferAboveMaximumPriceFieldController = (option) => {
    if (option === '=' || option === 'competeAccordingToCompetitor') {
      this.setState({ extremesSectionOfferAboveMaximumPriceFieldFlag: false });
    } else {
      this.setState({ extremesSectionOfferAboveMaximumPriceFieldFlag: true });
    }
  }

  extremeSectionNoCompetitorPrice = (option) => {
    if (option === 'byCompetition') {
      this.setState({ extremesSectionNoCompetitorPriceSetFlag: true });
    } else {
      this.setState({ extremesSectionNoCompetitorPriceSetFlag: false, extremesSectionNoCompetitorPriceFieldFlag: true });
    }
  }

  extremesSectionNoCompetitorPriceFieldController = (option) => {
    if (option === '=' || option === 'competeAccordingToCompetitor') {
      this.setState({ extremesSectionNoCompetitorPriceFieldFlag: false });
    } else {
      this.setState({ extremesSectionNoCompetitorPriceFieldFlag: true });
    }
  }

  isNumberValidator = (rule, value, callback) => {
    if (value && isNaN(value)) {
      callback('Please enter a number!');
    } else if (!value) {
      callback('Please enter a number!');
    }
    callback();
  }

  percentageValidator = (rule, value, callback) => {
    if (value && (value > 100 || value < 0)) {
      callback('Please enter valid percentage!');
    }
    callback();
  }

  generateHashForBackend = (values) => {
    const hashForBackend = {
      userId: this.props.currentUser.id,
      companyId: this.props.currentUser.company_id,
      name: values.strategyName,
      competitionType: values.competitionType,
    }

    // Competition
    if (values.competitionType === 'onlyBuyBox') {
      hashForBackend.onlyBuyBox = { buyBox: values.buyboxOffer };
    } else if (values.competitionType === 'onlyLowest') {
      hashForBackend.onlyLowest = { lowest: values.lowestOffer };
    } else if (values.competitionType === 'buyBoxThenLowest') {
      hashForBackend.buyBoxThenLowest = {
        buyBox: values.buyboxOffer,
        lowest: values.lowestOffer
      }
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
      type: values.competeWith
    };
    if (values.competeWith !== 'dontReprice') {
      const byCompetition = {};
      const competitionBelowBuyBoxExists = {};
      const competitionBelowBuyBoxNotExists = {};

      if (values.offerBelowEqualToBuyBoxStrategy === 'dontReprice') {
        competitionBelowBuyBoxExists.dontReprice = true;
      } else if (values.offerBelowEqualToBuyBoxStrategy === 'competeToHigherCompetition') {
        competitionBelowBuyBoxExists.competeAccordingToSeller = true;
      } else {
        competitionBelowBuyBoxExists.operator = values.offerBelowEqualToBuyBoxStrategy;
        if (values.offerBelowEqualToBuyBoxStrategy !== '=') {
          competitionBelowBuyBoxExists.changePrice = parseFloat(values.offerBelowEqualToBuyBoxValue);
          competitionBelowBuyBoxExists.priceType = values.offerBelowEqualToBuyBoxUnit;
        }
      }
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
    const excludeSeller = {};

    if (values.sellerRating) {
      excludeSeller.ratingLessThan = parseFloat(values.sellerRating);
    }
    if (values.sellerFeedbackCount) {
      excludeSeller.feedbackCountLessThan = parseFloat(values.sellerFeedbackCount);
    }
    if (values.sellerIdWantToCompeteWith) {
      const splitedIds = values.sellerIdWantToCompeteWith.split(',');
      const trimedIds = splitedIds.map((id) => id.trim());
      const filteredIds = trimedIds.filter((id) => { if (id) return true; });
      excludeSeller.byIds = filteredIds;
    }
    if (values.ifAmazon) {
      excludeSeller.ifAmazon = true;
    }
    if (values.amazonWarehouseDeals) {
      excludeSeller.ifAmazonWarehouse = true;
    }
    if (values.withFreeShipping) {
      excludeSeller.withFreeShipping = true;
    }
    if (values.ignoreBackordered) {
      excludeSeller.ignoreBackordered = true;
    }
    hashForBackend.excludeSeller = excludeSeller;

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

    return hashForBackend;
  }

  generateFieldsDataUsingHash = (hashFromBackend) => {
    const fieldsData = {
      strategyName: hashFromBackend.name
    };

    // Competition
    this.setState({ competitionType: hashFromBackend.competitionType });
    if (hashFromBackend.competitionType === 'onlyBuyBox') {
      fieldsData.competitionType = 'onlyBuyBox';
      fieldsData.buyboxOffer = hashFromBackend.onlyBuyBox.buyBox;

    } else if (hashFromBackend.competitionType === 'onlyLowest') {
      fieldsData.competitionType = 'onlyLowest';
      fieldsData.lowestOffer = hashFromBackend.onlyLowest.lowest;

    } else if (hashFromBackend.competitionType === 'buyBoxThenLowest') {
      fieldsData.competitionType = 'buyBoxThenLowest';
      fieldsData.buyboxOffer = hashFromBackend.buyBoxThenLowest.buyBox;
      fieldsData.lowestOffer = hashFromBackend.buyBoxThenLowest.lowest;
    }

    // Particular Competition
    fieldsData.defaultRepricingStrategy = hashFromBackend.settings.default.operator;
    if (hashFromBackend.settings.default.operator !== '=') {
      this.setState({ particularCompetitorSectionDefaultCompetitorFieldFlag: true });
      fieldsData.defaultRepricingValue = hashFromBackend.settings.default.changePrice;
      fieldsData.defaultRepricingUnit = hashFromBackend.settings.default.priceType;
    } else {
      this.setState({ particularCompetitorSectionDefaultCompetitorFieldFlag: false });
    }

    if (hashFromBackend.settings.amazon) {
      this.setState({ competitorAmazonFlag: true });
      fieldsData.amazonRepricingStrategy = hashFromBackend.settings.amazon.operator;
      if (hashFromBackend.settings.amazon.operator !== '=') {
        this.setState({ particularCompetitorSectionAmazonCompetitorFieldFlag: true });
        fieldsData.amazonRepricingValue = hashFromBackend.settings.amazon.changePrice;
        fieldsData.amazonRepricingUnit = hashFromBackend.settings.amazon.priceType;
      } else {
        this.setState({ particularCompetitorSectionAmazonCompetitorFieldFlag: false });
      }
    }

    if (hashFromBackend.settings.fba) {
      this.setState({ competitorFBAFlag: true });
      fieldsData.fbaRepricingStrategy = hashFromBackend.settings.fba.operator;
      if (hashFromBackend.settings.fba.operator !== '=') {
        this.setState({ particularCompetitorSectionFBACompetitorFieldFlag: true });
        fieldsData.fbaRepricingValue = hashFromBackend.settings.fba.changePrice;
        fieldsData.fbaRepricingUnit = hashFromBackend.settings.fba.priceType;
      } else {
        this.setState({ particularCompetitorSectionFBACompetitorFieldFlag: false });
      }
    }

    if (hashFromBackend.settings.fbm) {
      this.setState({ competitorFBMFlag: true });
      fieldsData.fbmRepricingStrategy = hashFromBackend.settings.fbm.operator;
      if (hashFromBackend.settings.fbm.operator !== '=') {
        this.setState({ particularCompetitorSectionFBMCompetitorFieldFlag: true });
        fieldsData.fbmRepricingValue = hashFromBackend.settings.fbm.changePrice;
        fieldsData.fbmRepricingUnit = hashFromBackend.settings.fbm.priceType;
      } else {
        this.setState({ particularCompetitorSectionFBMCompetitorFieldFlag: false });
      }
    }

    // Buybox Winner
    fieldsData.competeWith = hashFromBackend.buyBoxWinner.type;
    if (hashFromBackend.buyBoxWinner.type === 'dontReprice') {
      this.setState({ repricingFieldsInBuyboxWinnerSectionFlag: false });
    } else {

      if (hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxExists.dontReprice) {
        this.setState({ buyboxWinnerSectionAnyBuyboxOfferFieldFlag: false });
        fieldsData.offerBelowEqualToBuyBoxStrategy = 'dontReprice'
      } else if (hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxExists.competeAccordingToSeller) {
        this.setState({ buyboxWinnerSectionAnyBuyboxOfferFieldFlag: false });
        fieldsData.offerBelowEqualToBuyBoxStrategy = 'competeToHigherCompetition'
      } else {
        fieldsData.offerBelowEqualToBuyBoxStrategy = hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxExists.operator;
        if (hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxExists.operator !== '=') {
          this.setState({ buyboxWinnerSectionAnyBuyboxOfferFieldFlag: true });
          fieldsData.offerBelowEqualToBuyBoxValue = hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxExists.changePrice;
          fieldsData.offerBelowEqualToBuyBoxUnit = hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxExists.priceType;
        } else {
          this.setState({ buyboxWinnerSectionAnyBuyboxOfferFieldFlag: false });
        }
      }

      if (hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxNotExists.dontReprice) {
        this.setState({ buyboxWinnerSectionNoBuyboxOfferFieldFlag: false });
        fieldsData.noOfferBelowEqualToBuyBoxStrategy = 'dontReprice'
      } else if (hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxNotExists.competeAccordingToSeller) {
        this.setState({ buyboxWinnerSectionNoBuyboxOfferFieldFlag: false });
        fieldsData.noOfferBelowEqualToBuyBoxStrategy = 'competeToHigherCompetition'
      } else {
        fieldsData.noOfferBelowEqualToBuyBoxStrategy = hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxNotExists.operator;
        if (hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxNotExists.operator !== '=') {
          this.setState({ buyboxWinnerSectionNoBuyboxOfferFieldFlag: true });
          fieldsData.noOfferBelowEqualToBuyBoxValue = hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxNotExists.changePrice;
          fieldsData.noOfferBelowEqualToBuyBoxUnit = hashFromBackend.buyBoxWinner.byCompetition.competitionBelowBuyBoxNotExists.priceType;
        } else {
          this.setState({ buyboxWinnerSectionNoBuyboxOfferFieldFlag: false });
        }
      }
    }

    // Exclude Sellers
    if (hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.ratingLessThan) {
      fieldsData.sellerRating = hashFromBackend.excludeSeller.ratingLessThan;
    }
    if (hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.feedbackCountLessThan) {
      fieldsData.sellerFeedbackCount = hashFromBackend.excludeSeller.feedbackCountLessThan;
    }
    if (hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.byIds && hashFromBackend.excludeSeller.byIds.length !== 0) {
      let idsString = '';
      for (let i = 0; i < hashFromBackend.excludeSeller.byIds.length; i++) {
        idsString = idsString + hashFromBackend.excludeSeller.byIds[i];
        if (i !== hashFromBackend.excludeSeller.byIds.length - 1) {
          idsString = idsString + ', ';
        }
      }
      fieldsData.sellerIdWantToCompeteWith = idsString;
      // fieldsData.sellerIdWantToCompeteWith = hashFromBackend.excludeSeller.byIds.toString();
    }
    if (hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.ifAmazon) {
      fieldsData.ifAmazon = true;
      this.setState({ excludeSellerSectionIfAmazon: true });
    }
    if (hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.ifAmazonWarehouse) {
      fieldsData.amazonWarehouseDeals = true;
      this.setState({ excludeSellerSectionAmazonWarehouseDeals: true });
    }
    if (hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.withFreeShipping) {
      fieldsData.withFreeShipping = true;
      this.setState({ excludeSellerSectionWithFreeShipping: true });
    }
    if (hashFromBackend.excludeSeller && hashFromBackend.excludeSeller.ignoreBackordered) {
      fieldsData.ignoreBackordered = true;
      this.setState({ excludeSellerSectionIgnoreBackordered: true });
    }

    // Extremes
    // belowMinimum
    fieldsData.offerBelowYourMinimumPrice = hashFromBackend.belowMinimum.type;
    if (hashFromBackend.belowMinimum.type === 'byCompetition') {
      this.setState({ extremesSectionOfferBelowMinimumPriceSetFlag: true });

      if (hashFromBackend.belowMinimum.byCompetition.competeAccordingToSeller) {
        this.setState({ extremesSectionOfferBelowMinimumPriceFieldFlag: false });
        fieldsData.offerBelowYourMinimumPriceStrategy = 'competeAccordingToCompetitor';
      } else if (hashFromBackend.belowMinimum.byCompetition.operator === '=') {
        this.setState({ extremesSectionOfferBelowMinimumPriceFieldFlag: false });
        fieldsData.offerBelowYourMinimumPriceStrategy = '=';
      } else {
        this.setState({ extremesSectionOfferBelowMinimumPriceFieldFlag: true });
        fieldsData.offerBelowYourMinimumPriceStrategy = hashFromBackend.belowMinimum.byCompetition.operator;
        fieldsData.offerBelowYourMinimumPriceValue = hashFromBackend.belowMinimum.byCompetition.changePrice;
        fieldsData.offerBelowYourMinimumPriceUnit = hashFromBackend.belowMinimum.byCompetition.priceType;
      }
    } else {
      this.setState({ extremesSectionOfferBelowMinimumPriceSetFlag: false });
    }
    // aboveMaximum
    fieldsData.offerAboveYourMaximumPrice = hashFromBackend.aboveMaximum.type;
    if (hashFromBackend.aboveMaximum.type === 'byCompetition') {
      this.setState({ extremesSectionOfferAboveMaximumPriceSetFlag: true });

      if (hashFromBackend.aboveMaximum.byCompetition.competeAccordingToSeller) {
        this.setState({ extremesSectionOfferAboveMaximumPriceFieldFlag: false });
        fieldsData.offerAboveYourMaximumPriceStrategy = 'competeAccordingToCompetitor';
      } else if (hashFromBackend.aboveMaximum.byCompetition.operator === '=') {
        this.setState({ extremesSectionOfferAboveMaximumPriceFieldFlag: false });
        fieldsData.offerAboveYourMaximumPriceStrategy = '=';
      } else {
        this.setState({ extremesSectionOfferAboveMaximumPriceFieldFlag: true });
        fieldsData.offerAboveYourMaximumPriceStrategy = hashFromBackend.aboveMaximum.byCompetition.operator;
        fieldsData.offerAboveYourMaximumPriceValue = hashFromBackend.aboveMaximum.byCompetition.changePrice;
        fieldsData.offerAboveYourMaximumPriceUnit = hashFromBackend.aboveMaximum.byCompetition.priceType;
      }
    } else {
      this.setState({ extremesSectionOfferAboveMaximumPriceSetFlag: false });
    }
    // noCompetitor
    fieldsData.extremeSectionNoCompetitor = hashFromBackend.noCompetitor.type;
    if (hashFromBackend.noCompetitor.type === 'byCompetition') {
      this.setState({ extremesSectionNoCompetitorPriceSetFlag: true });

      if (hashFromBackend.noCompetitor.byCompetition.competeAccordingToSeller) {
        this.setState({ extremesSectionNoCompetitorPriceFieldFlag: false });
        fieldsData.noCompetitorPriceStrategy = 'competeAccordingToCompetitor';
      } else if (hashFromBackend.noCompetitor.byCompetition.operator === '=') {
        this.setState({ extremesSectionNoCompetitorPriceFieldFlag: false });
        fieldsData.noCompetitorPriceStrategy = '=';
      } else {
        this.setState({ extremesSectionNoCompetitorPriceFieldFlag: true });
        fieldsData.noCompetitorPriceStrategy = hashFromBackend.noCompetitor.byCompetition.operator;
        fieldsData.noCompetitorPriceValue = hashFromBackend.noCompetitor.byCompetition.changePrice;
        fieldsData.noCompetitorPriceUnit = hashFromBackend.noCompetitor.byCompetition.priceType;
      }
    } else {
      this.setState({ extremesSectionNoCompetitorPriceSetFlag: false });
    }
    // You Are Only Seller
    if (hashFromBackend.ifYouAreOnlySeller) {
      fieldsData.extremeSectionOnlySeller = hashFromBackend.ifYouAreOnlySeller;
    }

    return fieldsData;
  }

  resetFormState = () => {
    this.setState({
      competitionType: 'buyBoxThenLowest',
      // Competition Section
      competitorAmazonFlag: false,
      competitorFBAFlag: false,
      competitorFBMFlag: false,
      // Particular Competitor Section
      particularCompetitorSectionDefaultCompetitorFieldFlag: true,
      particularCompetitorSectionAmazonCompetitorFieldFlag: true,
      particularCompetitorSectionFBACompetitorFieldFlag: true,
      particularCompetitorSectionFBMCompetitorFieldFlag: true,
      // Buy Box Winner Section
      repricingFieldsInBuyboxWinnerSectionFlag: true,
      buyboxWinnerSectionAnyBuyboxOfferFieldFlag: false,
      buyboxWinnerSectionNoBuyboxOfferFieldFlag: true,
      // Exclude Seller Section
      excludeSellerSectionIfAmazon: false,
      excludeSellerSectionAmazonWarehouseDeals: false,
      excludeSellerSectionWithFreeShipping: false,
      excludeSellerSectionIgnoreBackordered: false,
      // Extremes Section
      extremesSectionOfferBelowMinimumPriceSetFlag: true,
      extremesSectionOfferBelowMinimumPriceFieldFlag: true,

      extremesSectionOfferAboveMaximumPriceSetFlag: false,
      extremesSectionOfferAboveMaximumPriceFieldFlag: true,

      extremesSectionNoCompetitorPriceSetFlag: true,
      extremesSectionNoCompetitorPriceFieldFlag: true
    });
  }

  handleSubmit = () => {
    const { form } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        console.log({ values });
        const hashForBackend = this.generateHashForBackend(values);
        console.log({ hashForBackend });

        // this.props.addStrategy(hashForBackend)
        //   .then((move) => {
        //     if (move) {
        //       window.location.assign('/react/reprice/strategy/listing');
        //     }
        //   });
        form.resetFields();
        this.resetFormState();
      }
    });
  }

  handleCancel = () => {
    this.props.form.resetFields();
    this.resetFormState();
  }

  handleUpdate = () => {
    const { form, updateStrategy } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const hashForBackend = this.generateHashForBackend(values);
        updateStrategy(hashForBackend)
          .then((move) => {
            if (move) {
              window.location.assign('/react/reprice/strategy/listing');
            }
          });
        form.resetFields();
        this.resetFormState();
      }
    });
  }

  getPageTitle = () => {
    if (this.props.Strategies.isViewing) {
      return 'Viewing Strategy'
    }
    if (this.props.Strategies.isEditing) {
      return 'Editing Strategy'
    }
    return 'New Strategy Form'
  }

  updateValueAsPervious = (values) => {
    console.log({ values });
    return values;
  }

  hashFormationWithNewInput = () => {
    const { form } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const inputValuesToGenerateHash = this.updateValueAsPervious(values);
        const hashForBackend = this.generateHashForBackend(inputValuesToGenerateHash);
        this.props.addStrategy(hashForBackend)
          .then((move) => {
            // if (move) {
            //   window.location.assign('/react/reprice/strategy/listing');
            // }
          });
        form.resetFields();
        this.resetFormState();
      }
    });
  }


  generateHashForBackendVersion2 = (values) => {
    const hashForBackend = {
      userId: this.props.currentUser.id,
      companyId: this.props.currentUser.company_id,
      name: values.strategyName,
      competitionType: values.competitionType,
    }

    // Competition
    if (values.competitionType === 'onlyBuyBox') {
      hashForBackend.onlyBuyBox = { buyBox: values.buyboxOffer };
      // } else if(values.competitionType === 'onlyLowest') {
      //   hashForBackend.onlyLowest = { lowest: values.lowestOffer };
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
      type: 'all'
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
    const excludeSeller = {};

    if (values.sellerRating) {
      excludeSeller.ratingLessThan = parseFloat(values.sellerRating);
    }
    if (values.sellerFeedbackCount) {
      excludeSeller.feedbackCountLessThan = parseFloat(values.sellerFeedbackCount);
    }
    if (values.sellerIdWantToCompeteWith) {
      const splitedIds = values.sellerIdWantToCompeteWith.split(',');
      const trimedIds = splitedIds.map((id) => id.trim());
      const filteredIds = trimedIds.filter((id) => { if (id) return true; });
      excludeSeller.byIds = filteredIds;
    }
    if (values.ifAmazon) {
      excludeSeller.ifAmazon = true;
    }
    if (values.amazonWarehouseDeals) {
      excludeSeller.ifAmazonWarehouse = true;
    }
    if (values.withFreeShipping) {
      excludeSeller.withFreeShipping = true;
    }
    if (values.ignoreBackordered) {
      excludeSeller.ignoreBackordered = true;
    }
    hashForBackend.excludeSeller = excludeSeller;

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


    // Minimum Maximum Pricing Technique
    const minMaxPricing = {
      technique: values.minMaxPricingTechnique,
      minFigure: values.minimumPricingFigure,
      maxFigure: values.maximumPricingFigure
    };
    hashForBackend.minMaxPricing = minMaxPricing;

    return hashForBackend;
  }

  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <div style={{ height: '100%', overflowY: 'auto' }}>
        <div style={{ height: '100%' }}>
          <PageHeader
            style={{ height: '54px' }}
            title={this.getPageTitle()}
            onBack={() => window.history.back()}
            extra={[
              this.props.Strategies.isEditing ? <Button key='update' onClick={() => this.handleUpdate()}>Update Strategy</Button>
                : (!this.props.Strategies.isViewing) ? <Button key='submit' onClick={() => this.handleSubmit()}>Submit</Button> : null,
              // <Button key='cancel' onClick={() => this.handleCancel()}>Cancel</Button>
            ]}
          />
          <div style={{ height: 'calc(100% - 54px)', textAlign: 'center' }}>
            <Form>

              {/* StrategyName */}
              <Card
                style={{
                  boxShadow: 'deepskyblue -4px -1px 1px',
                  margin: '5px',
                  borderRadius: '10px'
                }}
              >
                <Form.Item
                  label="Strategy Name"
                  style={{ width: '350px' }}
                >
                  {getFieldDecorator('strategyName', {
                    rules: [
                      {
                        required: true,
                        message: 'Please input Strategy Name!',
                      }
                    ],
                  })(<Input disabled={this.props.Strategies.isViewing} placeholder='Strategy Name' />)}
                </Form.Item>
              </Card>

              {/* Competition */}
              <Card
                style={{
                  boxShadow: 'deepskyblue -4px -1px 1px',
                  margin: '5px',
                  borderRadius: '10px'
                }}
              >

                <h3>Competition</h3>
                <Divider />

                <div style={{ display: 'flex', flexDirection: 'row' }}>
                  <Card
                    style={{
                      width: '33%',
                      // boxShadow: '0px -2px 3px red',
                      margin: '5px',
                      // borderRadius: '10px',
                      border: 'none'
                    }}
                  >
                    <Form.Item
                      style={{ width: '350px' }}
                      label={
                        <span>Competition Type&nbsp;
                        <Tooltip title='Select the type of offer you want to compete with:'>
                            <Icon type="question-circle" />
                          </Tooltip>
                        </span>}
                    >
                      {getFieldDecorator('competitionType', {
                        initialValue: 'buyBoxThenLowest',
                        rules: [
                          { required: true, message: 'Please select your Competition Type!' },
                        ],
                      })(<Select
                        key='1'
                        disabled={this.props.Strategies.isViewing}
                        getPopupContainer={trigger => trigger.parentNode}
                        onChange={(value) => this.setState({ competitionType: value })}
                        showSearch
                        optionFilterProp='children'
                      >
                        <Option value="onlyBuyBox">Only Buy Box</Option>
                        <Option value="onlyLowest">Only Lowest</Option>
                        <Option value="buyBoxThenLowest">Buy Box then Lowest</Option>
                      </Select>
                      )}
                    </Form.Item>
                  </Card>

                  {(this.state.competitionType === 'onlyBuyBox' || this.state.competitionType === 'buyBoxThenLowest') ?
                    <Card
                      style={{
                        width: '33%',
                        // boxShadow: '0px -2px 3px red',
                        margin: '5px',
                        // borderRadius: '10px',
                        border: 'none'
                      }}
                    >
                      <Form.Item
                        style={{ width: '350px' }}
                        label={
                          <span>Choose BuyBox Offer From&nbsp;
                          <Tooltip title='Choose the type of offers to compete with Buy Box offer'>
                              <Icon type="question-circle" />
                            </Tooltip>
                          </span>}
                      >
                        {getFieldDecorator('buyboxOffer', {
                          initialValue: 'all',
                          rules: [
                            { required: true, message: 'Please select any offfer to compete with buybox!' },
                          ],
                        })(<Select
                          key='2'
                          disabled={this.props.Strategies.isViewing}
                          getPopupContainer={trigger => trigger.parentNode}
                          showSearch
                          optionFilterProp='children'
                        >
                          <Option value="fba">Only FBA</Option>
                          <Option value="fbm">Only FBM</Option>
                          <Option value="fbaThenFbm">FBA then FBM</Option>
                          <Option value="fbmThenFba">FBM then FBA</Option>
                          <Option value="all">All</Option>
                        </Select>
                        )}
                      </Form.Item>
                    </Card>
                    : null
                  }

                  {(this.state.competitionType === 'onlyLowest' || this.state.competitionType === 'buyBoxThenLowest') ?
                    <Card
                      style={{
                        width: '33%',
                        // boxShadow: '0px -2px 3px red',
                        margin: '5px',
                        // borderRadius: '10px',
                        border: 'none'
                      }}
                    >
                      <Form.Item
                        style={{ width: '350px' }}
                        label={
                          <span>Choose Lowest Offer From&nbsp;
                          <Tooltip title='Choose the type of offers to compete with lowest offer'>
                              <Icon type="question-circle" />
                            </Tooltip>
                          </span>}
                      >
                        {getFieldDecorator('lowestOffer', {
                          initialValue: 'fba',
                          rules: [
                            { required: true, message: 'Please select any lowest offer!' },
                          ],
                        })(<Select
                          key='3'
                          disabled={this.props.Strategies.isViewing}
                          getPopupContainer={trigger => trigger.parentNode}
                          showSearch
                          optionFilterProp='children'
                        >
                          <Option value="fba">Only FBA</Option>
                          <Option value="fbm">Only FBM</Option>
                          <Option value="fbaThenFbm">FBA then FBM</Option>
                          <Option value="fbmThenFba">FBM then FBA</Option>
                          <Option value="all">All</Option>
                        </Select>
                        )}
                      </Form.Item>
                    </Card>
                    : null
                  }
                </div>

              </Card>

              {/* Compete Against Particular Competitor */}
              <Card
                style={{
                  boxShadow: 'deepskyblue -4px -1px 1px',
                  margin: '5px',
                  borderRadius: '10px'
                }}
              >
                <h3>How To Compete Against Particular Competitor</h3>
                <Divider />

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', flexDirection: 'row' }}>
                    <Card
                      bodyStyle={{
                        padding: '30px'
                      }}
                      style={{
                        width: '35%',
                        // boxShadow: '0px -1px 1px',
                        margin: '5px',
                        borderRadius: '10px'
                      }}
                    >
                      <span>Default Competitor&nbsp;
                        <Tooltip title='Compete Against All Competitors. Used When No Specific Competitor Behaviour Is Provided.'>
                          <Icon type="question-circle" />
                        </Tooltip>
                      </span>
                    </Card>
                    <Card
                      bodyStyle={{
                        padding: '0px 10px'
                      }}
                      style={{
                        width: '65%',
                        // boxShadow: '0px -1px 1px red',
                        margin: '5px',
                        borderRadius: '10px',
                      }}
                    >
                      {
                        this.state.particularCompetitorSectionDefaultCompetitorFieldFlag ?
                          <Form.Item
                            style={{ margin: '20px', textAlign: 'left', padding: '0px 0px 0px 20px' }}
                            colon={false}
                            labelCol={{
                              xs: { span: 24 },
                              sm: { span: 9 },
                            }}
                            wrapperCol={{
                              xs: { span: 24 },
                              sm: { span: 15 },
                            }}
                            label={
                              <span>How to Reprice Against Competitor &nbsp;
                            <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competition.'>
                                  <Icon type="question-circle" />
                                </Tooltip>
                              </span>
                            }
                          >
                            {getFieldDecorator('defaultRepricingValue', {
                              rules: [{
                                validator: this.isNumberValidator,
                              }
                                //   { type: 'number', message: 'Please input a Valid price!' }
                              ],
                              initialValue: 0.01
                            })(
                              <Input
                                disabled={this.props.Strategies.isViewing}
                                style={{
                                  width: '90%',
                                  size: "small",
                                  // textAlign: 'left',
                                  paddingLeft: '20px'
                                }}
                                addonBefore={
                                  getFieldDecorator('defaultRepricingStrategy', {
                                    initialValue: '-',
                                  })(
                                    <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: '170px' }} onChange={this.particularCompetitorSectionDefaultCompetitorFieldController}>
                                      <Option value='+'>Add to Price</Option>
                                      <Option value='-'>Subtract from Price</Option>
                                      <Option value='='>Match Price</Option>
                                    </Select>,
                                  )
                                }
                                addonAfter={
                                  getFieldDecorator('defaultRepricingUnit', {
                                    initialValue: '$',
                                  })(
                                    <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: 70 }}>
                                      <Option value='$'>$</Option>
                                      <Option value='%'>%</Option>
                                    </Select>,
                                  )
                                }
                              />
                            )}
                          </Form.Item>
                          :
                          <Form.Item
                            style={{ margin: '20px', textAlign: 'left', padding: '0px 0px 0px 20px' }}
                            colon={false}
                            labelCol={{
                              xs: { span: 24 },
                              sm: { span: 9 },
                            }}
                            wrapperCol={{
                              xs: { span: 24 },
                              sm: { span: 15 },
                            }}
                            label={
                              <span>How to Reprice Against Competitor &nbsp;
                            <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competition.'>
                                  <Icon type="question-circle" />
                                </Tooltip>
                              </span>
                            }
                          >
                            {getFieldDecorator('defaultRepricingStrategy', {
                              rules: [
                                { message: 'Please Select!' }
                              ],
                            })(
                              <Select
                                disabled={this.props.Strategies.isViewing}
                                getPopupContainer={trigger => trigger.parentNode}
                                style={{
                                  width: '170px',
                                  paddingLeft: '20px'
                                }}
                                onChange={this.particularCompetitorSectionDefaultCompetitorFieldController}
                              >
                                <Option value='+'>Add to Price</Option>
                                <Option value='-'>Subtract from Price</Option>
                                <Option value='='>Match Price</Option>
                              </Select>
                            )}
                          </Form.Item>
                      }
                    </Card>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'row' }}>
                    <Card
                      bodyStyle={{
                        padding: '30px'
                      }}
                      style={{
                        width: '35%',
                        // boxShadow: '0px -1px 1px red',
                        margin: '5px',
                        borderRadius: '10px'
                      }}
                    >
                      <Switch
                        disabled={this.props.Strategies.isViewing}
                        size="small"
                        style={{
                          marginRight: '10px',
                          width: '40px'
                        }}
                        key='4'
                        checked={this.state.competitorAmazonFlag}
                        onChange={(show) => this.setState({ competitorAmazonFlag: show })}
                      />
                      <span>Against Amazon Competitor&nbsp;
                        <Tooltip title='Compete Differently Against Amazon.'>
                          <Icon type="question-circle" />
                        </Tooltip>
                      </span>
                    </Card>
                    {this.state.competitorAmazonFlag ?
                      <Card
                        bodyStyle={{
                          padding: '0px 10px'
                        }}
                        style={{
                          width: '65%',
                          // boxShadow: '0px -1px 1px red',
                          margin: '5px',
                          borderRadius: '10px'
                        }}
                      >
                        {
                          this.state.particularCompetitorSectionAmazonCompetitorFieldFlag ?
                            <Form.Item
                              style={{ margin: '20px', textAlign: 'left', padding: '0px 0px 0px 20px' }}
                              colon={false}
                              labelCol={{
                                xs: { span: 24 },
                                sm: { span: 9 },
                              }}
                              wrapperCol={{
                                xs: { span: 24 },
                                sm: { span: 15 },
                              }}
                              label={
                                <span>How to Reprice Against Amazon &nbsp;
                                <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competitor Amazon.'>
                                    <Icon type="question-circle" />
                                  </Tooltip>
                                </span>
                              }
                            >
                              {getFieldDecorator('amazonRepricingValue', {
                                rules: [{
                                  validator: this.isNumberValidator,
                                }
                                  //   { type: 'number', message: 'Please input a Valid price!' }
                                ],
                                initialValue: 0.01
                              })(
                                <Input
                                  disabled={this.props.Strategies.isViewing}
                                  style={{
                                    width: '90%',
                                    size: "small",
                                    // textAlign: 'left',
                                    paddingLeft: '20px'
                                  }}
                                  addonBefore={
                                    getFieldDecorator('amazonRepricingStrategy', {
                                      initialValue: '-',
                                    })(
                                      <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: '170px' }} onChange={this.particularCompetitorSectionAmazonCompetitorFieldController}>
                                        <Option value='+'>Add to Price</Option>
                                        <Option value='-'>Subtract from Price</Option>
                                        <Option value='='>Match Price</Option>
                                      </Select>,
                                    )
                                  }
                                  addonAfter={
                                    getFieldDecorator('amazonRepricingUnit', {
                                      initialValue: '$',
                                    })(
                                      <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: 70 }}>
                                        <Option value='$'>$</Option>
                                        <Option value='%'>%</Option>
                                      </Select>,
                                    )
                                  }
                                />
                              )}
                            </Form.Item>
                            :
                            <Form.Item
                              style={{ margin: '20px', textAlign: 'left', padding: '0px 0px 0px 20px' }}
                              colon={false}
                              labelCol={{
                                xs: { span: 24 },
                                sm: { span: 9 },
                              }}
                              wrapperCol={{
                                xs: { span: 24 },
                                sm: { span: 15 },
                              }}
                              label={
                                <span>How to Reprice Against Amazon &nbsp;
                                <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competitor Amazon.'>
                                    <Icon type="question-circle" />
                                  </Tooltip>
                                </span>
                              }
                            >
                              {getFieldDecorator('amazonRepricingStrategy', {
                                rules: [
                                  { message: 'Please Select!' }
                                ],
                              })(
                                <Select
                                  disabled={this.props.Strategies.isViewing}
                                  getPopupContainer={trigger => trigger.parentNode}
                                  style={{
                                    width: '170px',
                                    paddingLeft: '20px'
                                  }}
                                  onChange={this.particularCompetitorSectionAmazonCompetitorFieldController}
                                >
                                  <Option value='+'>Add to Price</Option>
                                  <Option value='-'>Subtract from Price</Option>
                                  <Option value='='>Match Price</Option>
                                </Select>
                              )}
                            </Form.Item>
                        }
                      </Card>
                      : null}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'row' }}>
                    <Card
                      bodyStyle={{
                        padding: '30px'
                      }}
                      style={{
                        width: '35%',
                        // boxShadow: '0px -1px 1px red',
                        margin: '5px',
                        borderRadius: '10px'
                      }}
                    >
                      <Switch
                        disabled={this.props.Strategies.isViewing}
                        key='5'
                        size="small"
                        style={{
                          marginRight: '10px',
                          width: '40px'
                        }}
                        checked={this.state.competitorFBAFlag}
                        onChange={(show) => this.setState({ competitorFBAFlag: show })}
                      />
                      <span>Against FBA Competitor&nbsp;
                        <Tooltip title='Compete Differently Against FBA.'>
                          <Icon type="question-circle" />
                        </Tooltip>
                      </span>
                    </Card>
                    {this.state.competitorFBAFlag ?
                      <Card
                        bodyStyle={{
                          padding: '0px 10px'
                        }}
                        style={{
                          width: '65%',
                          // boxShadow: '0px -1px 1px red',
                          margin: '5px',
                          borderRadius: '10px'
                        }}
                      >
                        {
                          this.state.particularCompetitorSectionFBACompetitorFieldFlag ?
                            <Form.Item
                              style={{ margin: '20px', textAlign: 'left', padding: '0px 0px 0px 20px' }}
                              colon={false}
                              labelCol={{
                                xs: { span: 24 },
                                sm: { span: 9 },
                              }}
                              wrapperCol={{
                                xs: { span: 24 },
                                sm: { span: 15 },
                              }}
                              label={
                                <span>How to Reprice Against FBA &nbsp;
                                <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competition.'>
                                    <Icon type="question-circle" />
                                  </Tooltip>
                                </span>
                              }
                            >
                              {getFieldDecorator('fbaRepricingValue', {
                                rules: [{
                                  validator: this.isNumberValidator,
                                }
                                  //   { type: 'number', message: 'Please input a Valid price!' }
                                ],
                                initialValue: 0.01
                              })(
                                <Input
                                  disabled={this.props.Strategies.isViewing}
                                  style={{
                                    width: '90%',
                                    size: "small",
                                    // textAlign: 'left',
                                    paddingLeft: '20px'
                                  }}
                                  addonBefore={
                                    getFieldDecorator('fbaRepricingStrategy', {
                                      initialValue: '-',
                                    })(
                                      <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: '170px' }} onChange={this.particularCompetitorSectionFBACompetitorFieldController}>
                                        <Option value='+'>Add to Price</Option>
                                        <Option value='-'>Subtract from Price</Option>
                                        <Option value='='>Match Price</Option>
                                      </Select>,
                                    )
                                  }
                                  addonAfter={
                                    getFieldDecorator('fbaRepricingUnit', {
                                      initialValue: '$',
                                    })(
                                      <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: 70 }}>
                                        <Option value='$'>$</Option>
                                        <Option value='%'>%</Option>
                                      </Select>,
                                    )
                                  }
                                />
                              )}
                            </Form.Item>
                            :
                            <Form.Item
                              style={{ margin: '20px', textAlign: 'left', padding: '0px 0px 0px 20px' }}
                              colon={false}
                              labelCol={{
                                xs: { span: 24 },
                                sm: { span: 9 },
                              }}
                              wrapperCol={{
                                xs: { span: 24 },
                                sm: { span: 15 },
                              }}
                              label={
                                <span>How to Reprice Against FBA &nbsp;
                                <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competition.'>
                                    <Icon type="question-circle" />
                                  </Tooltip>
                                </span>
                              }
                            >
                              {getFieldDecorator('fbaRepricingStrategy', {
                                rules: [
                                  { message: 'Please Select!' }
                                ],
                              })(
                                <Select
                                  getPopupContainer={trigger => trigger.parentNode}
                                  disabled={this.props.Strategies.isViewing}
                                  style={{
                                    width: '170px',
                                    paddingLeft: '20px'
                                  }}
                                  onChange={this.particularCompetitorSectionFBACompetitorFieldController}
                                >
                                  <Option value='+'>Add to Price</Option>
                                  <Option value='-'>Subtract from Price</Option>
                                  <Option value='='>Match Price</Option>
                                </Select>
                              )}
                            </Form.Item>
                        }
                      </Card>
                      : null}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'row' }}>
                    <Card
                      bodyStyle={{
                        padding: '30px'
                      }}
                      style={{
                        width: '35%',
                        // boxShadow: '0px -1px 1px red',
                        margin: '5px',
                        borderRadius: '10px'
                      }}
                    >
                      <Switch
                        disabled={this.props.Strategies.isViewing}
                        size="small"
                        style={{
                          marginRight: '10px',
                          width: '40px'
                        }}
                        key='6'
                        checked={this.state.competitorFBMFlag}
                        onChange={(show) => this.setState({ competitorFBMFlag: show })}
                      />
                      <span>Against FBM Competitor&nbsp;
                        <Tooltip title='Compete Differently Against FBM.'>
                          <Icon type="question-circle" />
                        </Tooltip>
                      </span>
                    </Card>
                    {this.state.competitorFBMFlag ?
                      <Card
                        bodyStyle={{
                          padding: '0px 10px'
                        }}
                        style={{
                          width: '65%',
                          // boxShadow: '0px -1px 1px red',
                          margin: '5px',
                          borderRadius: '10px'
                        }}
                      >
                        {
                          this.state.particularCompetitorSectionFBMCompetitorFieldFlag ?
                            <Form.Item
                              style={{ margin: '20px', textAlign: 'left', padding: '0px 0px 0px 20px' }}
                              colon={false}
                              labelCol={{
                                xs: { span: 24 },
                                sm: { span: 9 },
                              }}
                              wrapperCol={{
                                xs: { span: 24 },
                                sm: { span: 15 },
                              }}
                              label={
                                <span>How to Reprice Against FBM &nbsp;
                                <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competition.'>
                                    <Icon type="question-circle" />
                                  </Tooltip>
                                </span>
                              }
                            >
                              {getFieldDecorator('fbmRepricingValue', {
                                rules: [{
                                  validator: this.isNumberValidator,
                                }
                                  //   { type: 'number', message: 'Please input a Valid price!' }
                                ],
                                initialValue: 0.01
                              })(
                                <Input
                                  disabled={this.props.Strategies.isViewing}
                                  style={{
                                    width: '90%',
                                    size: "small",
                                    // textAlign: 'left',
                                    paddingLeft: '20px'
                                  }}
                                  addonBefore={
                                    getFieldDecorator('fbmRepricingStrategy', {
                                      initialValue: '-',
                                    })(
                                      <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: '170px' }} onChange={this.particularCompetitorSectionFBMCompetitorFieldController}>
                                        <Option value='+'>Add to Price</Option>
                                        <Option value='-'>Subtract from Price</Option>
                                        <Option value='='>Match Price</Option>
                                      </Select>,
                                    )
                                  }
                                  addonAfter={
                                    getFieldDecorator('fbmRepricingUnit', {
                                      initialValue: '$',
                                    })(
                                      <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: 70 }}>
                                        <Option value='$'>$</Option>
                                        <Option value='%'>%</Option>
                                      </Select>,
                                    )
                                  }
                                />
                              )}
                            </Form.Item>
                            :
                            <Form.Item
                              style={{ margin: '20px', textAlign: 'left', padding: '0px 0px 0px 20px' }}
                              colon={false}
                              labelCol={{
                                xs: { span: 24 },
                                sm: { span: 9 },
                              }}
                              wrapperCol={{
                                xs: { span: 24 },
                                sm: { span: 15 },
                              }}
                              label={
                                <span>How to Reprice Against FBM &nbsp;
                                <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competition.'>
                                    <Icon type="question-circle" />
                                  </Tooltip>
                                </span>
                              }
                            >
                              {getFieldDecorator('fbmRepricingStrategy', {
                                rules: [
                                  { message: 'Please Select!' }
                                ],
                              })(
                                <Select
                                  disabled={this.props.Strategies.isViewing}
                                  getPopupContainer={trigger => trigger.parentNode}
                                  style={{
                                    width: '170px',
                                    paddingLeft: '20px'
                                  }}
                                  onChange={this.particularCompetitorSectionFBMCompetitorFieldController}
                                >
                                  <Option value='+'>Add to Price</Option>
                                  <Option value='-'>Subtract from Price</Option>
                                  <Option value='='>Match Price</Option>
                                </Select>
                              )}
                            </Form.Item>
                        }
                      </Card>
                      : null}
                  </div>
                </div>
              </Card>

              {/* Buy Box Winner */}
              <Card
                style={{
                  boxShadow: 'deepskyblue -4px -1px 1px',
                  margin: '5px',
                  borderRadius: '10px',
                }}
              >

                <h3>If You Are Buy Box Winner</h3>
                <Divider />

                <div style={{ display: 'flex', flexDirection: 'row' }}>

                  <Card
                    style={{
                      width: '26%',
                      // boxShadow: '0px -2px 3px red',
                      margin: '5px',
                      // borderRadius: '10px',
                      border: 'none'
                    }}
                  >
                    <Form.Item
                      colon={false}
                      // style={{ width: '250px' }}
                      label='Compete With'
                    >
                      {getFieldDecorator('competeWith', {
                        initialValue: 'All',
                        rules: [
                          { message: 'Please select any offfer to compete with buybox!' },
                        ],
                      })(<Select
                        key='7'
                        getPopupContainer={trigger => trigger.parentNode}
                        disabled={this.props.Strategies.isViewing}
                        onChange={this.checkToShowRepricingFieldsInBuyboxWinnerSection}
                        showSearch
                        optionFilterProp='children'
                      >
                        <Option value="fba">Only FBA</Option>
                        <Option value="fbm">Only FBM</Option>
                        <Option value="fbaThenFbm">FBA then FBM</Option>
                        <Option value="FbmThenFba">FBM then FBA</Option>
                        <Option value="All">All</Option>
                        <Option value="dontReprice">Don't Reprice</Option>
                      </Select>
                      )}
                    </Form.Item>
                  </Card>

                  {this.state.repricingFieldsInBuyboxWinnerSectionFlag ?
                    <Card
                      style={{
                        width: '37%',
                        // boxShadow: '0px -2px 3px red',
                        margin: '5px',
                        // borderRadius: '10px',
                        border: 'none'
                      }}
                    >
                      {
                        this.state.buyboxWinnerSectionAnyBuyboxOfferFieldFlag ?
                          <Form.Item
                            colon={false}
                            label='If Any Offer Below or Equal to Buy Box Price'
                          >
                            {getFieldDecorator('offerBelowEqualToBuyBoxValue', {
                              rules: [{
                                validator: this.isNumberValidator,
                              }
                                //   { type: 'number', message: 'Please input a Valid price!' }
                              ],
                              initialValue: 0.01
                            })(
                              <Input
                                disabled={this.props.Strategies.isViewing}
                                style={{
                                  width: '80%',
                                  size: "small",
                                }}
                                addonBefore={
                                  getFieldDecorator('offerBelowEqualToBuyBoxStrategy', {
                                    initialValue: 'dontReprice'
                                  })(
                                    <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} onChange={this.buyboxWinnerSectionAnyBuyboxOfferFieldController}>
                                      <Option value='+'>Add to Price</Option>
                                      <Option value='-'>Subtract from Price</Option>
                                      <Option value='='>Match Price</Option>
                                      <Option value='competeToHigherCompetition'>
                                        <span>Compete to Higher Competition&nbsp;
                                    <Tooltip title='Compete to competition above your price using competitor settings.'>
                                            <Icon type='question-circle' />
                                          </Tooltip>
                                        </span>
                                      </Option>
                                      <Option value='dontReprice'>Don't Reprice</Option>
                                    </Select>,
                                  )
                                }
                                addonAfter={
                                  getFieldDecorator('offerBelowEqualToBuyBoxUnit', {
                                    initialValue: '$',
                                  })(
                                    <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: 70 }}>
                                      <Option value='$'>$</Option>
                                      <Option value='%'>%</Option>
                                    </Select>,
                                  )
                                }
                              />
                            )}
                          </Form.Item>
                          :
                          <Form.Item
                            colon={false}
                            label='If Any Offer Below or Equal to Buy Box Price'
                          >
                            {getFieldDecorator('offerBelowEqualToBuyBoxStrategy', {
                              initialValue: 'dontReprice'
                            })(
                              <Select
                                disabled={this.props.Strategies.isViewing}
                                getPopupContainer={trigger => trigger.parentNode}
                                style={{
                                  width: 'fit-content',
                                  minWidth: '250px',
                                  size: "small"
                                }}
                                onChange={this.buyboxWinnerSectionAnyBuyboxOfferFieldController}
                              >
                                <Option value='+'>Add to Price</Option>
                                <Option value='-'>Subtract from Price</Option>
                                <Option value='='>Match Price</Option>
                                <Option value='competeToHigherCompetition'>
                                  <span>Compete to Higher Competition&nbsp;
                                <Tooltip title='Compete to competition above your price using competitor settings.'>
                                      <Icon type='question-circle' />
                                    </Tooltip>
                                  </span>
                                </Option>
                                <Option value='dontReprice'>Don't Reprice</Option>
                              </Select>
                            )}
                          </Form.Item>
                      }
                    </Card>
                    : null
                  }

                  {this.state.repricingFieldsInBuyboxWinnerSectionFlag ?
                    <Card
                      style={{
                        width: '37%',
                        // boxShadow: '0px -2px 3px red',
                        margin: '5px',
                        // borderRadius: '10px',
                        border: 'none'
                      }}
                    >
                      {
                        this.state.buyboxWinnerSectionNoBuyboxOfferFieldFlag ?
                          <Form.Item
                            colon={false}
                            label='If No Offer Below or Equal to Buy Box Price'
                          >
                            {getFieldDecorator('noOfferBelowEqualToBuyBoxValue', {
                              rules: [{
                                validator: this.isNumberValidator,
                              }
                                //   { type: 'number', message: 'Please input a Valid price!' }
                              ],
                              initialValue: 0.01
                            })(
                              <Input
                                disabled={this.props.Strategies.isViewing}
                                style={{
                                  width: '80%',
                                  size: "small",
                                }}
                                addonBefore={
                                  getFieldDecorator('noOfferBelowEqualToBuyBoxStrategy', {
                                    initialValue: '-'
                                  })(
                                    <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} onChange={this.buyboxWinnerSectionNoBuyboxOfferFieldController}>
                                      <Option value='+'>Add to Price</Option>
                                      <Option value='-'>Subtract from Price</Option>
                                      <Option value='='>Match Price</Option>
                                      <Option value='competeToHigherCompetition'>
                                        <span>Compete to Higher Competition&nbsp;
                                    <Tooltip title='Compete to competition above your price using competitor settings.'>
                                            <Icon type='question-circle' />
                                          </Tooltip>
                                        </span>
                                      </Option>
                                      <Option value='dontReprice'>Don't Reprice</Option>
                                    </Select>,
                                  )
                                }
                                addonAfter={
                                  getFieldDecorator('noOfferBelowEqualToBuyBoxUnit', {
                                    initialValue: '$',
                                  })(
                                    <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: 70 }}>
                                      <Option value='$'>$</Option>
                                      <Option value='%'>%</Option>
                                    </Select>,
                                  )
                                }
                              />
                            )}
                          </Form.Item>
                          :
                          <Form.Item
                            colon={false}
                            label='If No Offer Below or Equal to Buy Box Price'
                          >
                            {getFieldDecorator('noOfferBelowEqualToBuyBoxStrategy', {
                              initialValue: 'dontReprice'
                            })(
                              <Select
                                disabled={this.props.Strategies.isViewing}
                                getPopupContainer={trigger => trigger.parentNode}
                                style={{
                                  width: 'fit-content',
                                  minWidth: '250px',
                                  size: "small"
                                }}
                                onChange={this.buyboxWinnerSectionNoBuyboxOfferFieldController}
                              >
                                <Option value='+'>Add to Price</Option>
                                <Option value='-'>Subtract from Price</Option>
                                <Option value='='>Match Price</Option>
                                <Option value='competeToHigherCompetition'>
                                  <span>Compete to Higher Competition&nbsp;
                                <Tooltip title='Compete to competition above your price using competitor settings.'>
                                      <Icon type='question-circle' />
                                    </Tooltip>
                                  </span>
                                </Option>
                                <Option value='dontReprice'>Don't Reprice</Option>
                              </Select>
                            )}
                          </Form.Item>
                      }
                    </Card>
                    : null
                  }
                </div>
              </Card>

              {/* Exclude Sellers */}
              <Card
                style={{
                  boxShadow: 'deepskyblue -4px -1px 1px',
                  margin: '5px',
                  borderRadius: '10px',
                }}
              >

                <h3>Exclude Sellers</h3>
                <Divider />

                <div style={{ display: 'flex', flexDirection: 'row' }}>
                  <Form.Item
                    style={{ width: '33%' }}
                    label={
                      <span>If Seller Rating Less Than&nbsp;
                      <Tooltip title='Exclude Sellers with Rating Less Than Following:'>
                          <Icon type="question-circle" />
                        </Tooltip>
                      </span>}
                  >
                    {getFieldDecorator('sellerRating', {
                      rules: [{
                        validator: this.percentageValidator
                      }]
                    })(
                      <Input
                        disabled={this.props.Strategies.isViewing}
                        placeholder='Exclude Seller with Ratings less than(in %)'
                        type='number'
                        style={{ width: '90%' }}
                        addonAfter={
                          <span>%</span>
                        }
                      />
                    )}
                  </Form.Item>
                  <Form.Item
                    style={{ width: '33%' }}
                    label={
                      <span>If Seller Feedback Count Less Than&nbsp;
                      <Tooltip title='Exclude Sellers with Feedback Rating Count Less Than Following'>
                          <Icon type="question-circle" />
                        </Tooltip>
                      </span>}
                  >
                    {getFieldDecorator('sellerFeedbackCount', {
                    })(
                      <Input
                        disabled={this.props.Strategies.isViewing}
                        placeholder='Exclude Seller with Feedback Count less than'
                        type='number'
                        style={{ width: '90%' }}
                      />
                    )}
                  </Form.Item>
                  <Form.Item
                    style={{ width: '33%' }}
                    label={
                      <span>From Seller ID List &nbsp;
                      <Tooltip title="Enter the Seller ID's (Comma ',' separated if more than one) you dont want to compete with">
                          <Icon type="question-circle" />
                        </Tooltip>
                      </span>}
                  >
                    {getFieldDecorator('sellerIdWantToCompeteWith', {
                      rules: [
                        { message: 'Please type!' },
                      ],
                    })(
                      <Input
                        disabled={this.props.Strategies.isViewing}
                        placeholder='Enter Comma Separated Seller IDs list you want to Exclude'
                        type='text'
                        style={{ width: '90%' }}
                      />
                    )}
                  </Form.Item>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row' }}>
                  <Card
                    bodyStyle={{
                      padding: '8px'
                    }}
                    style={{
                      width: '30%',
                      // boxShadow: '0px -1px 1px red',
                      margin: '0 25px',
                      borderRadius: '10px'
                    }}
                  >
                    <Form.Item
                      className='ant-form-item-for-exclude-seller-section'
                      colon={false}
                      labelCol={{
                        xs: { span: 24 },
                        sm: { span: 15 },
                      }}
                      wrapperCol={{
                        xs: { span: 24 },
                        sm: { span: 9 },
                      }}
                      label={
                        <span>
                          If Amazon (amazon.com)
                        </span>
                      }
                      style={{
                        textAlign: 'left',
                        marginBottom: '0px'
                      }}
                    >
                      {getFieldDecorator('ifAmazon', {
                      })(
                        <Switch
                          disabled={this.props.Strategies.isViewing}
                          checked={this.state.excludeSellerSectionIfAmazon}
                          size="small"
                          style={{
                            marginRight: '10px',
                            width: '40px'
                          }}
                          key='11'
                          onChange={(show) => this.setState({ excludeSellerSectionIfAmazon: show })}
                        />
                      )}
                    </Form.Item>
                  </Card>
                  <Card
                    bodyStyle={{
                      padding: '8px'
                    }}
                    style={{
                      width: '30%',
                      // boxShadow: '0px -1px 1px red',
                      margin: '0 25px',
                      borderRadius: '10px'
                    }}
                  >
                    <Form.Item
                      className='ant-form-item-for-exclude-seller-section'
                      colon={false}
                      labelCol={{
                        xs: { span: 24 },
                        sm: { span: 15 },
                      }}
                      wrapperCol={{
                        xs: { span: 24 },
                        sm: { span: 9 },
                      }}
                      label={
                        <span>
                          If Amazon Warehouse Deals
                        </span>
                      }
                      style={{
                        textAlign: 'left',
                        marginBottom: '0px'
                      }}
                    >
                      {getFieldDecorator('amazonWarehouseDeals', {
                      })(
                        <Switch
                          disabled={this.props.Strategies.isViewing}
                          checked={this.state.excludeSellerSectionAmazonWarehouseDeals}
                          size="small"
                          style={{
                            marginRight: '10px',
                            width: '40px'
                          }}
                          key='11'
                          onChange={(show) => this.setState({ excludeSellerSectionAmazonWarehouseDeals: show })}
                        />
                      )}
                    </Form.Item>
                  </Card>
                  <Card
                    bodyStyle={{
                      padding: '8px'
                    }}
                    style={{
                      width: '30%',
                      // boxShadow: '0px -1px 1px red',
                      margin: '0 25px',
                      borderRadius: '10px'
                    }}
                  >
                    <Form.Item
                      colon={false}
                      labelCol={{
                        xs: { span: 24 },
                        sm: { span: 15 },
                      }}
                      wrapperCol={{
                        xs: { span: 24 },
                        sm: { span: 9 },
                      }}
                      label={
                        <span>
                          With Free Shipping
                        </span>
                      }
                      style={{
                        textAlign: 'left',
                        marginBottom: '0px'
                      }}
                    >
                      {getFieldDecorator('withFreeShipping', {
                      })(
                        <Switch
                          disabled={this.props.Strategies.isViewing}
                          checked={this.state.excludeSellerSectionWithFreeShipping}
                          size="small"
                          style={{
                            marginRight: '10px',
                            width: '40px'
                          }}
                          key='11'
                          onChange={(show) => this.setState({ excludeSellerSectionWithFreeShipping: show })}
                        />
                      )}
                    </Form.Item>
                  </Card>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row' }}>
                  <Card
                    bodyStyle={{
                      padding: '8px'
                    }}
                    style={{
                      width: '30%',
                      // boxShadow: '0px -1px 1px red',
                      margin: '24px 25px 0px',
                      borderRadius: '10px'
                    }}
                  >
                    <Form.Item
                      className='ant-form-item-for-exclude-seller-section'
                      colon={false}
                      labelCol={{
                        xs: { span: 24 },
                        sm: { span: 15 },
                      }}
                      wrapperCol={{
                        xs: { span: 24 },
                        sm: { span: 9 },
                      }}
                      label={
                        <span>
                          Ignore Backordered
                        </span>
                      }
                      style={{
                        textAlign: 'left',
                      }}
                    >
                      {getFieldDecorator('ignoreBackordered', {
                      })(
                        <Switch
                          disabled={this.props.Strategies.isViewing}
                          checked={this.state.excludeSellerSectionIgnoreBackordered}
                          size="small"
                          style={{
                            marginRight: '10px',
                            width: '40px'
                          }}
                          key='11'
                          onChange={(show) => this.setState({ excludeSellerSectionIgnoreBackordered: show })}
                        />
                      )}
                    </Form.Item>
                  </Card>
                </div>

              </Card>

              {/* Extremes */}
              <Card
                style={{
                  boxShadow: 'deepskyblue -4px -1px 1px',
                  margin: '5px',
                  borderRadius: '10px',
                }}
              >
                <h3>Extremes</h3>
                <Divider />
                <div style={{ display: 'flex', flexDirection: 'column' }}>

                  <div style={{ display: 'flex', flexDirection: 'row' }}>
                    <Card
                      bodyStyle={{
                        padding: '0px 10px'
                      }}
                      style={{
                        width: '50%',
                        margin: '5px',
                        border: 'none'
                      }}
                    >
                      <Form.Item
                        labelCol={{
                          xs: { span: 24 },
                          sm: { span: 12 },
                        }}
                        wrapperCol={{
                          xs: { span: 24 },
                          sm: { span: 12 },
                        }}
                        label='Competitor Offer Below Your Minimum Price'
                      >
                        {getFieldDecorator('offerBelowYourMinimumPrice', {
                          initialValue: 'byCompetition',
                          rules: [
                            { message: 'Please select!' },
                          ],
                        })(<Select
                          getPopupContainer={trigger => trigger.parentNode}
                          key='1'
                          disabled={this.props.Strategies.isViewing}
                          onChange={this.extremeSectionOfferBelowMinimumPrice}
                          showSearch
                          optionFilterProp='children'
                        >
                          <Option value="setMinimum">Use Minimum Price</Option>
                          <Option value="byCompetition">Compete to Competitor Above Minimum Price</Option>
                          <Option value="dontReprice">Don't Reprice</Option>
                        </Select>
                        )}
                      </Form.Item>
                    </Card>

                    {this.state.extremesSectionOfferBelowMinimumPriceSetFlag ?
                      <Card
                        bodyStyle={{
                          padding: '0px 10px'
                        }}
                        style={{
                          width: '50%',
                          margin: '5px',
                          border: 'none'
                        }}
                      >
                        {
                          this.state.extremesSectionOfferBelowMinimumPriceFieldFlag ?
                            <Form.Item
                              style={{ textAlign: 'left', width: '90%' }}
                              labelCol={{
                                xs: { span: 24 },
                                sm: { span: 9 },
                              }}
                              wrapperCol={{
                                xs: { span: 24 },
                                sm: { span: 15 },
                              }}
                              label='How to Reprice against Competitor'
                            >
                              {getFieldDecorator('offerBelowYourMinimumPriceValue', {
                                rules: [{
                                  validator: this.isNumberValidator,
                                }
                                  //   { type: 'number', message: 'Please input a Valid price!' }
                                ],
                                initialValue: 0.01
                              })(
                                <Input
                                  disabled={this.props.Strategies.isViewing}
                                  style={{
                                    size: "small",
                                    paddingLeft: '20px'
                                  }}
                                  addonBefore={
                                    getFieldDecorator('offerBelowYourMinimumPriceStrategy', {
                                      initialValue: '-',
                                    })(
                                      <Select
                                        getPopupContainer={trigger => trigger.parentNode}
                                        disabled={this.props.Strategies.isViewing}
                                        style={{ minWidth: '200px' }}
                                        onChange={this.extremesSectionOfferBelowMinimumPriceFieldController}
                                      >
                                        <Option value='+'>Add to Price</Option>
                                        <Option value='-'>Subtract from Price</Option>
                                        <Option value='='>Match Price</Option>
                                        <Option value='competeAccordingToCompetitor'>
                                          <span>Compete According to Competitor&nbsp;
                                      <Tooltip title='Compete to competition above your minimum price using competitor settings.'>
                                              <Icon type='question-circle' />
                                            </Tooltip>
                                          </span>
                                        </Option>
                                      </Select>,
                                    )
                                  }
                                  addonAfter={
                                    getFieldDecorator('offerBelowYourMinimumPriceUnit', {
                                      initialValue: '$',
                                    })(
                                      <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: 70 }}>
                                        <Option value='$'>$</Option>
                                        <Option value='%'>%</Option>
                                      </Select>,
                                    )
                                  }
                                />
                              )}
                            </Form.Item>
                            :
                            <Form.Item
                              style={{ textAlign: 'left', width: '90%' }}
                              labelCol={{
                                xs: { span: 24 },
                                sm: { span: 9 },
                              }}
                              wrapperCol={{
                                xs: { span: 24 },
                                sm: { span: 15 },
                              }}
                              label='How to Reprice against Competitor'
                            >
                              {getFieldDecorator('offerBelowYourMinimumPriceStrategy', {
                                rules: [
                                  { message: 'Please Select!' }
                                ],
                              })(
                                <Select
                                  getPopupContainer={trigger => trigger.parentNode}
                                  disabled={this.props.Strategies.isViewing}
                                  style={{
                                    width: 'fit-content',
                                    minWidth: '270px',
                                    paddingLeft: '20px'
                                  }}
                                  onChange={this.extremesSectionOfferBelowMinimumPriceFieldController}
                                >
                                  <Option value='+'>Add to Price</Option>
                                  <Option value='-'>Subtract from Price</Option>
                                  <Option value='='>Match Price</Option>
                                  <Option value='competeAccordingToCompetitor'>
                                    <span>Compete According to Competitor&nbsp;
                                  <Tooltip title='Compete to competition above your minimum price using competitor settings.'>
                                        <Icon type='question-circle' />
                                      </Tooltip>
                                    </span>
                                  </Option>
                                </Select>
                              )}
                            </Form.Item>
                        }
                      </Card>
                      : null
                    }
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'row' }}>
                    <Card
                      bodyStyle={{
                        padding: '0px 10px'
                      }}
                      style={{
                        width: '50%',
                        margin: '5px',
                        border: 'none'
                      }}
                    >
                      <Form.Item
                        labelCol={{
                          xs: { span: 24 },
                          sm: { span: 12 },
                        }}
                        wrapperCol={{
                          xs: { span: 24 },
                          sm: { span: 12 },
                        }}
                        label='Competitor Offer Above Your Maximum Price'
                      >
                        {getFieldDecorator('offerAboveYourMaximumPrice', {
                          initialValue: 'setMaximum',
                          rules: [
                            { message: 'Please select!' },
                          ],
                        })(<Select
                          key='1'
                          getPopupContainer={trigger => trigger.parentNode}
                          disabled={this.props.Strategies.isViewing}
                          onChange={this.extremeSectionOfferAboveMaximumPrice}
                          showSearch
                          optionFilterProp='children'
                        >
                          <Option value="setMaximum">Use Maximum Price</Option>
                          <Option value="byCompetition">Compete to Competitor Below Maximum Price</Option>
                          <Option value="dontReprice">Don't Reprice</Option>
                        </Select>
                        )}
                      </Form.Item>
                    </Card>

                    {this.state.extremesSectionOfferAboveMaximumPriceSetFlag ?
                      <Card
                        bodyStyle={{
                          padding: '0px 10px'
                        }}
                        style={{
                          width: '50%',
                          margin: '5px',
                          border: 'none'
                        }}
                      >
                        {
                          this.state.extremesSectionOfferAboveMaximumPriceFieldFlag ?
                            <Form.Item
                              style={{ textAlign: 'left', width: '90%' }}
                              labelCol={{
                                xs: { span: 24 },
                                sm: { span: 9 },
                              }}
                              wrapperCol={{
                                xs: { span: 24 },
                                sm: { span: 15 },
                              }}
                              label='How to Reprice against Competitor'
                            >
                              {getFieldDecorator('offerAboveYourMaximumPriceValue', {
                                rules: [{
                                  validator: this.isNumberValidator,
                                }
                                  //   { type: 'number', message: 'Please input a Valid price!' }
                                ],
                                initialValue: 0.01
                              })(
                                <Input
                                  disabled={this.props.Strategies.isViewing}
                                  style={{
                                    size: "small",
                                    paddingLeft: '20px'
                                  }}
                                  addonBefore={
                                    getFieldDecorator('offerAboveYourMaximumPriceStrategy', {
                                      initialValue: '-',
                                    })(
                                      <Select
                                        disabled={this.props.Strategies.isViewing}
                                        getPopupContainer={trigger => trigger.parentNode}
                                        style={{ minWidth: '200px' }}
                                        onChange={this.extremesSectionOfferAboveMaximumPriceFieldController}
                                      >
                                        <Option value='+'>Add to Price</Option>
                                        <Option value='-'>Subtract from Price</Option>
                                        <Option value='='>Match Price</Option>
                                        <Option value='competeAccordingToCompetitor'>
                                          <span>Compete According to Competitor&nbsp;
                                      <Tooltip title='Compete to competition below your maximum price using competitor settings.'>
                                              <Icon type='question-circle' />
                                            </Tooltip>
                                          </span>
                                        </Option>
                                      </Select>,
                                    )
                                  }
                                  addonAfter={
                                    getFieldDecorator('offerAboveYourMaximumPriceUnit', {
                                      initialValue: '$',
                                    })(
                                      <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: 70 }}>
                                        <Option value='$'>$</Option>
                                        <Option value='%'>%</Option>
                                      </Select>,
                                    )
                                  }
                                />
                              )}
                            </Form.Item>
                            :
                            <Form.Item
                              style={{ textAlign: 'left', width: '90%' }}
                              labelCol={{
                                xs: { span: 24 },
                                sm: { span: 9 },
                              }}
                              wrapperCol={{
                                xs: { span: 24 },
                                sm: { span: 15 },
                              }}
                              label='How to Reprice against Competitor'
                            >
                              {getFieldDecorator('offerAboveYourMaximumPriceStrategy', {
                                rules: [
                                  { message: 'Please Select!' }
                                ],
                              })(
                                <Select
                                  disabled={this.props.Strategies.isViewing}
                                  getPopupContainer={trigger => trigger.parentNode}
                                  style={{
                                    width: 'fit-content',
                                    minWidth: '270px',
                                    paddingLeft: '20px'
                                  }}
                                  onChange={this.extremesSectionOfferAboveMaximumPriceFieldController}
                                >
                                  <Option value='+'>Add to Price</Option>
                                  <Option value='-'>Subtract from Price</Option>
                                  <Option value='='>Match Price</Option>
                                  <Option value='competeAccordingToCompetitor'>
                                    <span>Compete According to Competitor&nbsp;
                                  <Tooltip title='Compete to competition below your maximum price using competitor settings.'>
                                        <Icon type='question-circle' />
                                      </Tooltip>
                                    </span>
                                  </Option>
                                </Select>
                              )}
                            </Form.Item>
                        }
                      </Card>
                      : null
                    }
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'row' }}>
                    <Card
                      bodyStyle={{
                        padding: '0px 10px'
                      }}
                      style={{
                        width: '50%',
                        margin: '5px',
                        border: 'none'
                      }}
                    >
                      <Form.Item
                        labelCol={{
                          xs: { span: 24 },
                          sm: { span: 12 },
                        }}
                        wrapperCol={{
                          xs: { span: 24 },
                          sm: { span: 12 },
                        }}
                        label='If No Competitor'
                      >
                        {getFieldDecorator('extremeSectionNoCompetitor', {
                          initialValue: 'byCompetition',
                          rules: [
                            { message: 'Please select!' },
                          ],
                        })(<Select
                          key='1'
                          getPopupContainer={trigger => trigger.parentNode}
                          disabled={this.props.Strategies.isViewing}
                          onChange={this.extremeSectionNoCompetitorPrice}
                          showSearch
                          optionFilterProp='children'
                        >
                          <Option value="setMaximum">Set Maximum</Option>
                          <Option value="byCompetition">Compete to Competitor Above Minimum Price</Option>
                          <Option value="dontReprice">Don't Reprice</Option>
                        </Select>
                        )}
                      </Form.Item>
                    </Card>

                    {this.state.extremesSectionNoCompetitorPriceSetFlag ?
                      <Card
                        bodyStyle={{
                          padding: '0px 10px'
                        }}
                        style={{
                          width: '50%',
                          margin: '5px',
                          border: 'none'
                        }}
                      >
                        {
                          this.state.extremesSectionNoCompetitorPriceFieldFlag ?
                            <Form.Item
                              style={{ textAlign: 'left', width: '90%' }}
                              labelCol={{
                                xs: { span: 24 },
                                sm: { span: 9 },
                              }}
                              wrapperCol={{
                                xs: { span: 24 },
                                sm: { span: 15 },
                              }}
                              label='How to Reprice against Competitor'
                            >
                              {getFieldDecorator('noCompetitorPriceValue', {
                                rules: [{
                                  validator: this.isNumberValidator,
                                }
                                  //   { type: 'number', message: 'Please input a Valid price!' }
                                ],
                                initialValue: 0.01
                              })(
                                <Input
                                  disabled={this.props.Strategies.isViewing}
                                  style={{
                                    size: "small",
                                    paddingLeft: '20px'
                                  }}
                                  addonBefore={
                                    getFieldDecorator('noCompetitorPriceStrategy', {
                                      initialValue: '-',
                                    })(
                                      <Select
                                        disabled={this.props.Strategies.isViewing}
                                        getPopupContainer={trigger => trigger.parentNode}
                                        style={{ minWidth: '200px' }}
                                        onChange={this.extremesSectionNoCompetitorPriceFieldController}
                                      >
                                        <Option value='+'>Add to Price</Option>
                                        <Option value='-'>Subtract from Price</Option>
                                        <Option value='='>Match Price</Option>
                                        <Option value='competeAccordingToCompetitor'>
                                          <span>Compete According to Competitor&nbsp;
                                      <Tooltip title='Compete to competition above your minimum price using competitor settings.'>
                                              <Icon type='question-circle' />
                                            </Tooltip>
                                          </span>
                                        </Option>
                                      </Select>,
                                    )
                                  }
                                  addonAfter={
                                    getFieldDecorator('noCompetitorPriceUnit', {
                                      initialValue: '$',
                                    })(
                                      <Select getPopupContainer={trigger => trigger.parentNode} disabled={this.props.Strategies.isViewing} style={{ width: 70 }}>
                                        <Option value='$'>$</Option>
                                        <Option value='%'>%</Option>
                                      </Select>,
                                    )
                                  }
                                />
                              )}
                            </Form.Item>
                            :
                            <Form.Item
                              style={{ textAlign: 'left', width: '90%' }}
                              labelCol={{
                                xs: { span: 24 },
                                sm: { span: 9 },
                              }}
                              wrapperCol={{
                                xs: { span: 24 },
                                sm: { span: 15 },
                              }}
                              label='How to Reprice against Competitor'
                            >
                              {getFieldDecorator('noCompetitorPriceStrategy', {
                                rules: [
                                  { message: 'Please Select!' }
                                ],
                              })(
                                <Select
                                  disabled={this.props.Strategies.isViewing}
                                  getPopupContainer={trigger => trigger.parentNode}
                                  style={{
                                    width: 'fit-content',
                                    minWidth: '270px',
                                    paddingLeft: '20px'
                                  }}
                                  onChange={this.extremesSectionNoCompetitorPriceFieldController}
                                >
                                  <Option value='+'>Add to Price</Option>
                                  <Option value='-'>Subtract from Price</Option>
                                  <Option value='='>Match Price</Option>
                                  <Option value='competeAccordingToCompetitor'>
                                    <span>Compete According to Competitor&nbsp;
                                  <Tooltip title='Compete to competition above your minimum price using competitor settings.'>
                                        <Icon type='question-circle' />
                                      </Tooltip>
                                    </span>
                                  </Option>
                                </Select>
                              )}
                            </Form.Item>
                        }
                      </Card>
                      : null
                    }
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'row' }}>
                    <Card
                      bodyStyle={{
                        padding: '0px 10px'
                      }}
                      style={{
                        width: '50%',
                        margin: '5px',
                        border: 'none'
                      }}
                    >
                      <Form.Item
                        labelCol={{
                          xs: { span: 24 },
                          sm: { span: 12 },
                        }}
                        wrapperCol={{
                          xs: { span: 24 },
                          sm: { span: 12 },
                        }}
                        label='If You Are Only Seller'
                      >
                        {getFieldDecorator('extremeSectionOnlySeller', {
                          initialValue: 'setMaximum',
                          rules: [
                            { message: 'Please select!' },
                          ],
                        })(<Select
                          key='1'
                          disabled={this.props.Strategies.isViewing}
                          getPopupContainer={trigger => trigger.parentNode}
                          onChange={this.extremeSectionOnlySeller}
                          showSearch
                          optionFilterProp='children'
                        >
                          <Option value="setMaximum">Set Maximum</Option>
                          <Option value="dontReprice">Don't Reprice</Option>
                        </Select>
                        )}
                      </Form.Item>
                    </Card>
                  </div>

                </div>
              </Card>
            </Form>
          </div>
        </div>
      </div>
    );
  }
}

const WrappedForm = Form.create({ name: 'strategy' })(Grid);

export default WrappedForm;
