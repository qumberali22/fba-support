export default class CustomDropdownFilter {

  init(params) {
    this.params = params;
    this.valueGetter = params.valueGetter;
    this.filterValue = {};
    this.components = {};
    this.setupGui(params);
  }

  setupTemplate(params) {
    this.gui = document.createElement('div');
    this.gui.style.padding = '10px';
    const handleChange = (event) => {
      const value = event.target.value;
      const filterName = event.target.name;

      if (value === 'clear-filter') {
        delete this.filterValue[filterName];
      } else {
        this.filterValue[filterName] = value;
      }

      params.filterChangedCallback();
    };

    params.filterDef.filterOptions.forEach((option) => {
      let eContainer = document.createElement('div');
      eContainer.style.marginBottom = '8px';
      if (option.label && option.label !== '') {
        let eLabel = document.createElement('label');
        eLabel.innerText = option.label;
        eContainer.appendChild(eLabel);
      }

      let eSelect = document.createElement('select');
      eSelect.style.width = '100%';
      if (!option.name) throw new Error('CustomDropdownFilter: filterParams.filterOptions[i].name cannot be undefined, null or empty');
      eSelect.setAttribute('name', option.name);
      option.values.forEach((value) => {
        eSelect.options[eSelect.options.length] = new Option(value.key, value.value);
      });

      eSelect.addEventListener('change', handleChange)

      eContainer.appendChild(eSelect);
      this.components[eSelect.name] = eSelect;

      this.gui.appendChild(eContainer);

    });

  }

  setupGui(params) {

    if (params.filterDef === null || params.filterDef === undefined) {
      throw new Error('CustomDropdownFilter: filterParams.filterDef cannot be null');
    }

    this.setupTemplate(params);

  }

  getGui() {
    return this.gui;
  }

  doesFilterPass(params) {
    let passed = true;
    // logic
    return passed;
  }

  isFilterActive() {
    return this.filterValue !== null && this.filterValue !== undefined && this.filterValue !== '';
  }

  getModel() {
    const model = { values: this.filterValue, filterType: 'set' };
    return model;
  }

  setModel(model) {
    if (model && model.length > 0) {
      model.forEach((obj) => {
        this.filterValue[obj.name] = obj.value;
        this.components[obj.name].value = obj.value;
      });
    } else {
      this.filterValue = model.value;
    }
  }

}

