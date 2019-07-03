import PropTypes from 'prop-types';
import React from 'react';

export default class SellerSku extends React.Component {
  static propTypes = {
    // inventories: PropTypes.string.isRequired,
  };

  /**
   * @param props - Comes from your rails view.
   */
  constructor(props) {
    super(props);
    // How to set initial state in ES6 class syntax
    // https://reactjs.org/docs/state-and-lifecycle.html#adding-local-state-to-a-class
    this.state = { inventories: this.props.inventories };
  }

  updateName = (name) => {
    console.log(name)
    this.setState({ name });
  };

  render() {
    return (
      <div>
        <h3>
          Hello, {this.state.inventories}!
        </h3>
        <hr />
        <form >
          <label htmlFor="name">
            Say hello to:
          </label>
          <input
            id="name"
            type="text"
            value={this.state.inventories + ",,,"}
            onChange={(e) => this.updateName(e.target.value)}
          />
        </form>
      </div>
    );
  }
}
