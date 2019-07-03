import PropTypes from 'prop-types';
import React from 'react';
import { Table } from 'reactstrap';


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
    console.log(this.props.inventories)
    this.state = { inventories: this.props.inventories };
  }

  // updateName = (name) => {
  //   console.log(name)
  //   this.setState({ name });
  // };

  render() {
    return (
      // <div>
      //   Hello, { this.state.inventories.map((inventory, index) =>
      //     (<div key={index}>
      //       <strong>sku</strong>: {inventory.sku} --
      //       <strong>price</strong>: {inventory.price} --
      //       <strong>fnsku</strong>: {inventory.fnsku} --
      //       <strong>Amazon Selling</strong>: {inventory.amazon_selling} --
      //       <strong>bbs</strong>: {inventory.bbs} --
      //       <strong>Inbound</strong>: {inventory.inbound_quantity} --
      //       <strong>Reserved Quantity</strong>: {inventory.reserved_quantity} --
      //       <strong>Total Quantity</strong>: {inventory.total_quantity} --
      //       <strong>Unsellable Qauntity</strong>: {inventory.unsellable_quantity} --
      //       <strong>Buy Box Price</strong>: {inventory.buy_box_price} --
      //       <strong>Lowest FBA Offer </strong>: {inventory.lowest_fba_offer} --
      //       <strong>Lowest FBM Offer </strong>: {inventory.lowest_fbm_offer} --
      //       </div>))
      //     }
      //   <hr />
      // </div>
      <Table>
        <thead>
          <tr>
            <th>#</th>
            <th>First Name</th>
            <th>Last Name</th>
            <th>Username</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">1</th>
            <td>Mark</td>
            <td>Otto</td>
            <td>@mdo</td>
          </tr>
          <tr>
            <th scope="row">2</th>
            <td>Jacob</td>
            <td>Thornton</td>
            <td>@fat</td>
          </tr>
          <tr>
            <th scope="row">3</th>
            <td>Larry</td>
            <td>the Bird</td>
            <td>@twitter</td>
          </tr>
        </tbody>
      </Table>
    );
  }
}
