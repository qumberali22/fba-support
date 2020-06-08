import React from 'react';
import { Steps, Icon, PageHeader, Input, Select, Switch, Button, Form, Divider, Card } from 'antd';

const { Step } = Steps;

class Grid extends React.Component {
  state = {
    currentStep: 0,
    strategyType: null,
    extremeSectionNoCompetitor: 'byCompetition',
    extremeSectionOfferBelowYourMinimumPrice: 'byCompetition',
    extremeSectionOfferAboveYourMaximumPrice: 'dontReprice',
    extremeSectionOnlySeller: 'setMaximum',
    competeDifferentlyWithAmazon: false,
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
  }

  componentDidMount() {
    console.log('Mounting');
  }
  
  componentWillUnmount() {
    console.log('Mounting');
  }
  
  sampleOnChange = (value) => {
    console.log('On Change Clicked', value);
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
      competeDifferentlyWithFBM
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
    return modifiedValues;    
  }

  generateHashForBackend  = (values) => {
    const hashForBackend = {
      userId: this.props.currentUser.id,
      companyId: this.props.currentUser.company_id,
      name: values.strategyName,
      competitionType: values.competitionType,
    }
    
    // Competition
    if(values.competitionType === 'onlyBuyBox') {
      hashForBackend.onlyBuyBox = { buyBox: 'all'/*values.buyboxOffer*/ };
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

    if(values.defaultRepricingStrategy !== '=') {
      defaults.changePrice = parseFloat(values.defaultRepricingValue);
      defaults.priceType = values.defaultRepricingUnit;
    }
    settings.default = { ...defaults };
    if(values.amazonRepricingStrategy) {
      const amazon = {
        operator: values.amazonRepricingStrategy
      }
      if(values.amazonRepricingStrategy !== '=') {
        amazon.changePrice = parseFloat(values.amazonRepricingValue);
        amazon.priceType = values.amazonRepricingUnit;
      }
      settings.amazon = amazon;
    }
    if(values.fbaRepricingStrategy) {
      const fba = {
        operator: values.fbaRepricingStrategy
      }
      if(values.fbaRepricingStrategy !== '=') {
        fba.changePrice = parseFloat(values.fbaRepricingValue);
        fba.priceType = values.fbaRepricingUnit;
      }
      settings.fba = fba;
    }
    if(values.fbmRepricingStrategy) {
      const fbm = {
        operator: values.fbmRepricingStrategy
      }
      if(values.fbmRepricingStrategy !== '=') {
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
    if(values.competeWith !== 'dontReprice') {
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

      if(values.noOfferBelowEqualToBuyBoxStrategy === 'dontReprice') {
        competitionBelowBuyBoxNotExists.dontReprice = true;
      } else if(values.noOfferBelowEqualToBuyBoxStrategy === 'competeToHigherCompetition') {
        competitionBelowBuyBoxNotExists.competeAccordingToSeller = true;
      } else {
        competitionBelowBuyBoxNotExists.operator = values.noOfferBelowEqualToBuyBoxStrategy;
        if(values.noOfferBelowEqualToBuyBoxStrategy !== '=') {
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
    
    if(values.sellerRating){
      excludeSeller.ratingLessThan = parseFloat(values.sellerRating);
    }
    if(values.sellerFeedbackCount){
      excludeSeller.feedbackCountLessThan = parseFloat(values.sellerFeedbackCount);
    }
    if(values.sellerIdWantToCompeteWith){
      const splitedIds = values.sellerIdWantToCompeteWith.split(',');
      const trimedIds = splitedIds.map((id) => id.trim());
      const filteredIds = trimedIds.filter((id) => { if(id) return true; });
      excludeSeller.byIds = filteredIds;
    }
    if(values.ifAmazon){
      excludeSeller.ifAmazon = true;
    }
    if(values.amazonWarehouseDeals){
      excludeSeller.ifAmazonWarehouse = true;
    }
    if(values.withFreeShipping){
      excludeSeller.withFreeShipping = true;
    }
    if(values.ignoreBackordered){
      excludeSeller.ignoreBackordered = true;
    }
    hashForBackend.excludeSeller = excludeSeller;

    // Extremes
    // belowMinimum
    const belowMinimum = {
      type: values.offerBelowYourMinimumPrice
    };
    if(values.offerBelowYourMinimumPrice === 'byCompetition') {
      const byCompetition = {}
      if(values.offerBelowYourMinimumPriceStrategy === 'competeAccordingToCompetitor') {
        byCompetition.competeAccordingToSeller = true;
      } else if(values.offerBelowYourMinimumPriceStrategy === '=') {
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
    if(values.offerAboveYourMaximumPrice === 'byCompetition') {
      const byCompetition = {}
      if(values.offerAboveYourMaximumPriceStrategy === 'competeAccordingToCompetitor') {
        byCompetition.competeAccordingToSeller = true;
      } else if(values.offerAboveYourMaximumPriceStrategy === '=') {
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
    if(values.extremeSectionNoCompetitor === 'byCompetition') {
      const byCompetition = {}
      if(values.noCompetitorPriceStrategy === 'competeAccordingToCompetitor') {
        byCompetition.competeAccordingToSeller = true;
      } else if(values.noCompetitorPriceStrategy === '=') {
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
    // const minMaxPricing = {
    //   technique: values.minMaxPricingTechnique,
    //   minFigure: values.minimumPricingFigure,
    //   maxFigure: values.maximumPricingFigure
    // };
    // hashForBackend.minMaxPricing = minMaxPricing;

    return hashForBackend;
  }

  getStepState = (stepNo) => {
    const { currentStep } = this.state;
    if(stepNo === currentStep) {
      return 'process'
    } else if (stepNo > currentStep) {
      return 'wait'
    } else if (stepNo < currentStep) {
      return 'finish'
    }
  }

  isNumberValidator = (rule, value, callback) => {
    if (value && isNaN(value)) {
      callback('Please enter a number!');
    } else if(!value){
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
      strategyType: null,
      extremeSectionNoCompetitor: 'byCompetition',
      extremeSectionOfferBelowYourMinimumPrice: 'byCompetition',
      extremeSectionOfferAboveYourMaximumPrice: 'dontReprice',
      extremeSectionOnlySeller: 'setMaximum',
      competeDifferentlyWithAmazon: false,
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
    });
  }

  handleSubmit = () => {
    const { form } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        console.log({ values });
        const modifiedValues = this.prepareValuesForHashGenerator(values);
        console.log({ modifiedValues });
        const hashForBackend = this.generateHashForBackend(modifiedValues);
        console.log({ hashForBackend });

        this.props.addStrategy(hashForBackend)
          .then((move) => {
            if (move) {
              window.location.assign('/react/reprice/strategy/listing');
            }
          });
        form.resetFields();
        this.resetFormState();
      } else {
        console.log(err);
      }
    });
  }

  render() {
    const { getFieldDecorator } = this.props.form;
    const { currentStep } = this.state;

    return (
      <div style={{ height: '100%', overflowY: 'auto' }}>
        <div style={{ height: '100%' }}>
          <PageHeader
            style={{ height: '54px' }}
            title='Strategy'
            onBack={() => window.history.back()}
            extra={[
              // <Button key='cancel' onClick={() => this.setState({ currentStep: currentStep + 1 })}>Cancel</Button>,
              // <Button key='submit' onClick={() => this.handleSubmit()}>Submit</Button>
            ]}
          />
          <Card>
            <div>
              <Steps>
                  <Step status={this.getStepState(0)}/>
                  <Step status={this.getStepState(1)}/>
                  <Step status={this.getStepState(2)}/>
                  <Step status={this.getStepState(3)}/>
                  <Step status={this.getStepState(4)}/>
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
          <div style={{height:'calc(100% - 138px)', textAlign: 'center'}}>
            <div id="page-content-wrapper">
              <div className="main-content">
                
                <div className="step-1"  style={ currentStep !== 0 ? { display: 'none' } : {}}>
                  <div className="main-icon">
                    <img src={require("../../../../assets/images/repricer/strategy-icon.svg")} alt="Strategy Name"/>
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
                    })(<input type="text" className="form-control" id="" placeholder="Strategy Name" />)}
                    {/* <input type="text" className="form-control" id="" placeholder="Strategy Name" /> */}
                    </div>
                    <div className="btn-section">
                      {/* <a href="#" className="btn btn-outline-info">Cancel</a> */}
                      <a href="#" className="btn btn-primary" onClick={() => this.setState({ currentStep: currentStep + 1 })}>Continue</a>
                    </div>
                  </div>
                </div>

                <div className="step-2" style={ currentStep !== 1 ? { display: 'none' } : {}}>
                  <div className="main-icon">
                    <img src={require("../../../../assets/images/repricer/strategy-selection.svg")} alt="Strategy Selection"/>
                  </div>
                  <div className="icon-title">Let's Select Strategy to Get You Win</div>
                  <div className="description">
                    Select any of these prepared special for you strategies to compare against vendors.
                     Optionally, you can define minimum and maximum price for listings assigned to this strategy.
                  </div>
                  <div className="let-thumbnail">
                    <div className="box-section">
                      <div className="wrap ML">
                        <div className="top-title">Coming Soon</div>
                        <div className="box" onClick={() => this.setState({ strategyType: null })} >
                          <div className="icon"><img src={require("../../../../assets/images/repricer/ML.svg")}/></div>
                          <div className="text-wrapper">
                            <div className="title">Machine Learning</div>
                            <div className="sub-heading">Automatical researches of competitors</div>
                          </div>
                        </div>
                      </div>
                      <div className="wrap BB">
                        <div className="top-title">OUR RECOMENDATION</div>
                        <div className="box" onClick={() => this.setState({ strategyType: 'onlyBuyBox' })}>
                          <div className="icon"><img src={require("../../../../assets/images/repricer/BB.svg")}/></div>
                          <div className="text-wrapper">
                            <div className="title">Buy Box Strategy</div>
                            <div className="sub-heading"> Direct Buy Box Competition</div>
                          </div>
                        </div>
                      </div>
                      <div className="wrap FV">
                        <div className="top-title">CUSTOMERS SELECTION</div>
                        <div className="box" onClick={() => this.setState({ strategyType: 'featureVendor' })}>
                          <div className="icon"><img src={require("../../../../assets/images/repricer/FV.svg")}/></div>
                          <div className="text-wrapper">
                            <div className="title"> Featured Vendors</div>
                            <div className="sub-heading">Competition with Featured Vendors</div>
                          </div>
                        </div>
                      </div>
                      <div className="wrap LP">
                        <div className="top-title d-none d-lg-block"></div>
                        <div className="box" onClick={() => this.setState({ strategyType: 'onlyLowest' })}>
                          <div className="icon"><img src={require("../../../../assets/images/repricer/LP.svg")}/></div>
                          <div className="text-wrapper">
                            <div className="title">Low Price</div>
                            <div className="sub-heading">Competition with Cheapest Products</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="btn-section">
                      <a href="#" className="btn btn-outline-info" onClick={() => this.setState({ currentStep: currentStep - 1 })}>Go back</a>
                      <a href="#" className="btn btn-primary" onClick={() => this.setState({ currentStep: currentStep + 1 })}>Continue</a>
                    </div>
                  </div>
                </div>

                <div className="step-3" style={ currentStep !== 2 ? { display: 'none' } : {}}>
                  <div className="main-icon">
                    <img src={require("../../../../assets/images/repricer/startegy-box.svg")} alt="Strategy Box"/>
                  </div>
                  <div className="icon-title">Customize your strategy for the Buy Box</div>
                  <div className="description">
                    Edit your settings to allow Sales.Support to get in the Buy Box.
                  </div>
                  <div className="content-wrapper">
                    <div className="grey-section">
                      <form action="" className='form'>
                        <label htmlFor="">Price against the competition</label>
                        <div className="select-wrapper">
                          {getFieldDecorator('defaultRepricingStrategy', {
                            initialValue: '-',
                          })(
                            <select className="selectpicker" onChange={(e) => this.setState({ defaultCompetitorFieldFlag: (e.target.value === '=') ? false : true })}>
                              <option value="+">Add to Price</option>
                              <option value="-">Subtract from Price</option>
                              <option value="=">Match Price</option>
                            </select>
                          )}
                          <div className="dollor-drop" style={this.state.defaultCompetitorFieldFlag ? {} : { display: 'none' }}>
                            <div className="price-select">
                              {getFieldDecorator('defaultRepricingUnit', {
                                initialValue: '$',
                              })(
                                <select className="selectpicker">
                                  <option value="$">$</option>
                                  <option value="%">%</option>
                                </select>
                              )}
                            </div>
                            <div className="form-group">
                              {getFieldDecorator('defaultRepricingValue', {
                                // rules: [{
                                //   validator: this.isNumberValidator,
                                // }],
                                initialValue: 0.01
                              })(
                                <input type="text" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" />
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="price-differntly-wrapper">
                          <div className="price-toggle">
                            <div className="price-tile">Price differently against Amazon</div>
                            <Switch onChange={(value) => this.setState({ competeDifferentlyWithAmazon: value })} />
                            {/* <div className="toggle-btn">
                              <label className="switch">
                                <input type="checkbox" onChange={(e) => this.sampleOnChange(e)}/>
                                <span className="slider round"></span>
                              </label>
                            </div> */}
                          </div>
                        </div>
                        <div className="select-wrapper" style= { this.state.competeDifferentlyWithAmazon ? {} : { display: 'none' }}>
                          {getFieldDecorator('amazonRepricingStrategy', {
                            initialValue: '-',
                          })(
                            <select className="selectpicker" onChange={(e) => this.setState({ amazonCompetitorFieldFlag: (e.target.value === '=') ? false : true })}>
                              <option value="+">Add to Price</option>
                              <option value="-">Subtract from Price</option>
                              <option value="=">Match Price</option>
                            </select>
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
                              // rules: [{
                              //   validator: this.isNumberValidator,
                              // }],
                              initialValue: 0.01
                            })(
                              <input type="text" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" />
                            )}
                          </div>
                          </div>
                        </div>

                        <div className="price-differntly-wrapper">
                          <div className="price-toggle">
                            <div className="price-tile">Price differently against FBA</div>
                            <Switch onChange={(value) => this.setState({ competeDifferentlyWithFBA: value })} />
                            {/* <div className="toggle-btn">
                              <label className="switch">
                                <input type="checkbox" onChange={(e) => this.sampleOnChange(e)}/>
                                <span className="slider round"></span>
                              </label>
                            </div> */}
                          </div>
                        </div>
                        <div className="select-wrapper" style= { this.state.competeDifferentlyWithFBA ? {} : { display: 'none' }}>
                          {getFieldDecorator('fbaRepricingStrategy', {
                            initialValue: '-',
                          })(
                            <select className="selectpicker" onChange={(e) => this.setState({ fbaCompetitorFieldFlag: (e.target.value === '=') ? false : true })}>
                              <option value="+">Add to Price</option>
                              <option value="-">Subtract from Price</option>
                              <option value="=">Match Price</option>
                            </select>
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
                            // rules: [{
                            //   validator: this.isNumberValidator,
                            // }],
                            initialValue: 0.01
                          })(
                            <input type="text" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" />
                          )}
                          </div>
                          </div>
                        </div>

                        <div className="price-differntly-wrapper">
                          <div className="price-toggle">
                            <div className="price-tile">Price differently against FBM</div>
                            <Switch onChange={(value) => this.setState({ competeDifferentlyWithFBM: value })} />
                            {/* <div className="toggle-btn">
                              <label className="switch">
                                <input type="checkbox" onChange={(e) => this.sampleOnChange(e)}/>
                                <span className="slider round"></span>
                              </label>
                            </div> */}
                          </div>
                        </div>
                        <div className="select-wrapper" style= { this.state.competeDifferentlyWithFBM ? {} : { display: 'none' }}>
                          {getFieldDecorator('fbmRepricingStrategy', {
                            initialValue: '-',
                          })(
                            <select className="selectpicker" onChange={(e) => this.setState({ fbmCompetitorFieldFlag: (e.target.value === '=') ? false : true })}>
                              <option value="+">Add to Price</option>
                              <option value="-">Subtract from Price</option>
                              <option value="=">Match Price</option>
                            </select>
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
                                // rules: [{
                                //   validator: this.isNumberValidator,
                                // }],
                                initialValue: 0.01
                              })(
                                <input type="text" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" />
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="set-price-section">
                          <label htmlFor="">Set price if there is no competition</label>
                          <div className="choose-price">
                            {/* <div onClick={()=>this.setState({ extremeSectionNoCompetitor: '' })} className="min brdr">Min</div> */}
                            <div onClick={()=>this.setState({ extremeSectionNoCompetitor: 'setMaximum' })} className={this.getActiveClassNoCompetitor('setMaximum', 'max brdr')}>Max</div>
                            <div onClick={()=>this.setState({ extremeSectionNoCompetitor: 'dontReprice' })} className={this.getActiveClassNoCompetitor('dontReprice', 'reprice brdr')}>Don't reprice</div>
                            <div onClick={()=>this.setState({ extremeSectionNoCompetitor: 'byCompetition' })} className={this.getActiveClassNoCompetitor('byCompetition', 'customize brdr')}>Customize</div>
                          </div>
                        </div>

{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
                        {/* <div className="set-to-section" style={this.state.extremeSectionNoCompetitor !== 'byCompetition' ? {display: 'none'} : {}}>
                          <label htmlFor="">Set to</label>
                          <div className="select-wrapper">
                            {getFieldDecorator('noCompetitorPriceStrategy', {
                              initialValue: '-',
                            })(
                              <select className="selectpicker" onChange={(e) => this.setState({ extremeSectionNoCompetitorFieldFlag: (e.target.value === '=') ? false : true })}>
                                <option value="+">Add to Price</option>
                                <option value="-">Subtract from Price</option>
                                <option value="=">Match Price</option>
                              </select>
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
                                  // rules: [{
                                  //   validator: this.isNumberValidator,
                                  // }],
                                  initialValue: 0.01
                                })(
                                  <input type="text" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" />
                                )}
                              </div>
                            </div>
                          </div>
                        </div> */}


                        <div className="set-to-section" style={this.state.extremeSectionNoCompetitor !== 'byCompetition' ? {display: 'none'} : {}}>
                          <label htmlFor="">Set to</label>
                          <div className="select-grid">
                            <div className="max-price">
                              {getFieldDecorator('noCompetitorPriceStrategy', {
                                initialValue: '-',
                              })(
                                <select className="selectpicker">
                                  <option value="+">Add to Price</option>
                                  <option value="-">Subtract from Price</option>
                                  <option value="=">Match Price</option>
                                </select>
                              )}
                            </div>
                            <div className="plus-min">
                              <select className="selectpicker">
                                <option>+</option>
                                <option>-</option>
                              </select>
                            </div>
                            <div className="choose">
                              <div className="dollor-drop">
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
                                  // rules: [{
                                  //   validator: this.isNumberValidator,
                                  // }],
                                  initialValue: 0.01
                                })(
                                  <input type="text" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" />
                                )}
                              </div>
                              </div>
                            </div>
                          </div>
                        </div>
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
                        {/* Below your minimum price section */}
                        <div className="set-price-section">
                          <label htmlFor="">If the competition is below your minimum price</label>
                          <div className="choose-price">
                            <div onClick={()=>this.setState({ extremeSectionOfferBelowYourMinimumPrice: 'setMinimum' })} className={this.getActiveClassOfferBelowYourMinimumPrice('setMaximum', 'max brdr')}>Use Minimum</div>
                            <div onClick={()=>this.setState({ extremeSectionOfferBelowYourMinimumPrice: 'dontReprice' })} className={this.getActiveClassOfferBelowYourMinimumPrice('dontReprice', 'reprice brdr')}>Don't reprice</div>
                            <div onClick={()=>this.setState({ extremeSectionOfferBelowYourMinimumPrice: 'byCompetition' })} className={this.getActiveClassOfferBelowYourMinimumPrice('byCompetition', 'customize brdr')}>Customize</div>
                          </div>
                        </div>
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
                        <div className="set-to-section" style={this.state.extremeSectionOfferBelowYourMinimumPrice !== 'byCompetition' ? {display: 'none'} : {}}>
                          <label htmlFor="">Set to</label>
                          <div className="select-wrapper">
                            {getFieldDecorator('offerBelowYourMinimumPriceStrategy', {
                              initialValue: '-',
                            })(
                              <select className="selectpicker" onChange={(e) => this.setState({ extremeSectionBelowMinimumPriceFieldFlag: (e.target.value === '=') ? false : true })}>
                                <option value="+">Add to Price</option>
                                <option value="-">Subtract from Price</option>
                                <option value="=">Match Price</option>
                              </select>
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
                                  // rules: [{
                                  //   validator: this.isNumberValidator,
                                  // }],
                                  initialValue: 0.01
                                })(
                                  <input type="text" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" />
                                )}
                              </div>
                            </div>
                          </div>
                        </div>




                        {/* <div className="set-to-section" style={this.state.extremeSectionOfferBelowYourMinimumPrice !== 'byCompetition' ? {display: 'none'} : {}}>
                          <label htmlFor="">Set to</label>
                          <div className="select-grid">
                            <div className="max-price">
                              {getFieldDecorator('offerBelowYourMinimumPriceStrategy', {
                                initialValue: '-',
                              })(
                                <select className="selectpicker">
                                  <option value="+">Add to Price</option>
                                  <option value="-">Subtract from Price</option>
                                  <option value="=">Match Price</option>
                                </select>
                              )}
                            </div>
                            <div className="plus-min">
                              <select className="selectpicker">
                                <option>+</option>
                                <option>-</option>
                              </select>
                            </div>
                            <div className="choose">
                              <div className="dollor-drop">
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
                                  // rules: [{
                                  //   validator: this.isNumberValidator,
                                  // }],
                                  initialValue: 0.01
                                })(
                                  <input type="text" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" />
                                )}
                              </div>
                              </div>
                            </div>
                          </div>
                        </div> */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
                        {/* Above maximum price section */}
                        <div className="set-price-section">
                          <label htmlFor="">If the competition above your maximum price</label>
                          <div className="choose-price">
                            <div onClick={()=>this.setState({ extremeSectionOfferAboveYourMaximumPrice: 'setMaximum' })} className={this.getActiveClassOfferAboveYourMaximumPrice('setMaximum', 'max brdr')}>Use Maximum</div>
                            <div onClick={()=>this.setState({ extremeSectionOfferAboveYourMaximumPrice: 'dontReprice' })} className={this.getActiveClassOfferAboveYourMaximumPrice('dontReprice', 'reprice brdr')}>Don't reprice</div>
                            <div onClick={()=>this.setState({ extremeSectionOfferAboveYourMaximumPrice: 'byCompetition' })} className={this.getActiveClassOfferAboveYourMaximumPrice('byCompetition', 'customize brdr')}>Customize</div>
                          </div>
                        </div>

{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}

                        <div className="set-to-section" style={this.state.extremeSectionOfferAboveYourMaximumPrice !== 'byCompetition' ? {display: 'none'} : {}}>
                          <label htmlFor="">Set to</label>
                          <div className="select-wrapper">
                            {getFieldDecorator('offerAboveYourMaximumPriceStrategy', {
                              initialValue: '-',
                            })(
                              <select className="selectpicker" onChange={(e) => this.setState({ extremeSectionAboveMaximumPriceFieldFlag: (e.target.value === '=') ? false : true })}>
                                <option value="+">Add to Price</option>
                                <option value="-">Subtract from Price</option>
                                <option value="=">Match Price</option>
                              </select>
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
                                  // rules: [{
                                  //   validator: this.isNumberValidator,
                                  // }],
                                  initialValue: 0.01
                                })(
                                  <input type="text" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" />
                                )}
                              </div>
                            </div>
                          </div>
                        </div>




                        {/* <div className="set-to-section" style={this.state.extremeSectionOfferAboveYourMaximumPrice !== 'byCompetition' ? {display: 'none'} : {}}>
                          <label htmlFor="">Set to</label>
                          <div className="select-grid">
                            <div className="max-price">
                              {getFieldDecorator('offerAboveYourMaximumPriceStrategy', {
                                initialValue: '-',
                              })(
                                <select className="selectpicker">
                                  <option value="+">Add to Price</option>
                                  <option value="-">Subtract from Price</option>
                                  <option value="=">Match Price</option>
                                </select>
                              )}
                            </div>
                            <div className="plus-min">
                              <select className="selectpicker">
                                <option>+</option>
                                <option>-</option>
                              </select>
                            </div>
                            <div className="choose">
                              <div className="dollor-drop">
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
                                  // rules: [{
                                  //   validator: this.isNumberValidator,
                                  // }],
                                  initialValue: 0.01
                                })(
                                  <input type="text" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" />
                                )}
                              </div>
                              </div>
                            </div>
                          </div>
                        </div> */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
{/* \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ */}
                        <div className="set-price-section">
                          <label htmlFor="">If You Are Only Seller</label> {/* If your price reaches your min price */}
                          <div className="choose-price">
                            <div onClick={()=>this.setState({ extremeSectionOnlySeller: 'setMaximum' })} className={this.getActiveClassOnlySeller('setMaximum', 'max brdr')}>Set to Maximum</div>
                            <div onClick={()=>this.setState({ extremeSectionOnlySeller: 'dontReprice' })} className={this.getActiveClassOnlySeller('dontReprice', 'reprice brdr')}>Don't reprice</div>
                          </div>
                        </div>

                        <div className="price-differntly-wrapper pt-0">
                          <div className="price-toggle">
                            <div className="price-tile">Use max price when out of stock</div>
                            <div className="toggle-btn">
                              <label className="switch">
                                <input type="checkbox" checked onChange={(e) => this.sampleOnChange(e.target.value)}/>
                                <span className="slider round"></span>
                              </label>
                            </div>
                          </div>
                        </div>

                      </form>
                    </div>

                    <div className="btn-section">
                      <a href="#" className="btn btn-outline-info" onClick={() => this.setState({ currentStep: currentStep - 1 })}>Go back</a>
                      <a href="#" className="btn btn-primary" onClick={() => this.setState({ currentStep: currentStep + 1 })}>Continue</a>
                    </div>

                  </div>
                </div>

                <div className="step-4"  style={ currentStep !== 3 ? { display: 'none' } : {}}>
                  <div className="main-icon">
                    <img src={require("../../../../assets/images/repricer/maximize-icon.svg")} alt="Strategy Name"/>
                  </div>
                  <div className="icon-title">Maximize your time</div>
                  <div className="description">
                    We will maximize your time in the Buy Box once you've won competition.
                  </div>
                  <div className="content-wrapper">
                    <form action="">
                      <div className="grey-section">
                        <label htmlFor="">When you've acquired the buy box</label>
                          <div className="select-wrapper">
                            {getFieldDecorator('noOfferBelowEqualToBuyBoxStrategy', {
                              initialValue: '-',
                            })(
                              <select className="selectpicker" onChange={(e) => this.setState({ acquiredBuyBoxFieldFlag: (e.target.value === '=') ? false : true })}>
                                <option value="+">Add to Price</option>
                                <option value="-">Subtract from Price</option>
                                <option value="=">Match Price</option>
                              </select>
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
                                  // rules: [{
                                  //   validator: this.isNumberValidator,
                                  // }],
                                  initialValue: 0.01
                                })(
                                  <input type="text" className="form-control" name="" id="" aria-describedby="helpId" placeholder="0,00" />
                                )}
                            </div>
                            </div>
                          </div>
                      </div>
                    </form>
                    <div className="btn-section">
                      <a href="#" className="btn btn-outline-info" onClick={() => this.setState({ currentStep: currentStep - 1 })}>GO BACK</a>
                      <a href="#" className="btn btn-primary" onClick={() => this.setState({ currentStep: currentStep + 1 })}>Continue</a>
                    </div>
                  </div>
                </div>

                <div className="step-5" style={ currentStep !== 4 ? { display: 'none' } : {}}>
                  <div className="main-icon">
                    <img src={require("../../../../assets/images/repricer/min-max-icon.svg")} alt="Strategy Selection"/>
                  </div>
                  <div className="icon-title">Minimum and Maximum Pricing</div>
                  <div className="description">
                    Strategy-wide min and max pricing, based on profit.
                  </div>
                  <div className="let-thumbnail">
                    <div className="box-section">
                      <div className="wrap ML">
                        <div className="box">
                          <div className="icon"><img src={require("../../../../assets/images/repricer/manual-icon.svg")}/></div>
                          <div className="text-wrapper">
                            <div className="sub-heading">Manual min/max for Listings</div>
                          </div>
                        </div>
                      </div>
                      <div className="wrap BB">
                        <div className="box">
                          <div className="icon"><img src={require("../../../../assets/images/repricer/investment-icon.svg")}/></div>
                          <div className="text-wrapper">
                            <div className="sub-heading">Return on Investment</div>
                          </div>
                        </div>
                      </div>
                      <div className="wrap FV">
                        <div className="box">
                          <div className="icon"><img src={require("../../../../assets/images/repricer/profit-icon.svg")}/></div>
                          <div className="text-wrapper">
                            <div className="sub-heading">Profit Margin</div>
                          </div>
                        </div>
                      </div>
                      <div className="wrap LP">
                        <div className="box">
                          <div className="icon"><img src={require("../../../../assets/images/repricer/amount-icon.svg")}/></div>
                          <div className="text-wrapper">
                            <div className="sub-heading">Fixed Amount of Profit</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="progress-bar-section">
                      <div className="progress-alret">
                        You'll have to manually specify the minimum and maximum prices for each listing under the Catalogs page.
                      </div>
                      <div className="bars-section pt-3">
                        <div className="min-max-section">
                          <div>
                            <label>Minimum Return</label>
                            <div className="input-group">
                              <input type="text" className="form-control" placeholder="0" />
                              <span className="input-group-append">%</span>
                            </div>
                          </div>
                          <div>
                            <label>Maximum Return</label>
                            <div className="input-group">
                              <input type="text" className="form-control" placeholder="0" />
                              <span className="input-group-append">%</span>
                            </div>
                          </div>
                        </div>

                        <div className="sample-calculation">
                          <div className="items-grid">
                            <div className="items-info">
                              <div><img src={require("../../../../assets/images/repricer/item.png")} alt="item" /></div>
                              <div className="img-info">
                                BSN N.O.-XPLODE Pre Workout
                                <div className="product">B00KZNOYDG</div>
                              </div>
                            </div>
                            <div className="reload-btn">
                              <a href="#">RELOAD</a>
                            </div>
                          </div>
                          <div className="sample-price-bar">
                            <div className="min-bar">
                              <div className="progress-bar-warpper">
                                <div className="progress-circle">
                                  <div className="barOverflow">
                                    <div className="bar" style={{ transform: "rotate(140deg)"}}></div>
                                  </div>
                                  <div className="bottom-text">
                                    <span className="value">$0</span>
                                    <span>Sample Min Price</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="max-bar">
                              <div className="progress-bar-warpper">
                                <div className="progress-circle">
                                  <div className="barOverflow">
                                    <div className="bar orange" style={{ transform: "rotate(140deg)" }}></div>
                                  </div>
                                  <div className="bottom-text">
                                    <span className="value orange">$74,56</span>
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
                      <a href="#" className="btn btn-outline-info" onClick={() => this.setState({ currentStep: currentStep - 1 })}>Go back</a>
                      <a href="#" className="btn btn-primary" onClick={() => this.handleSubmit()}>Done!</a>
                    </div>
                  </div>
                </div>

              </div>
            </div>


          </div>
        </div>
      </div>
    );
  }
}

const WrappedForm = Form.create({ name: 'strategy' })(Grid);

export default WrappedForm;
