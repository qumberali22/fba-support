import PropTypes from 'prop-types';
import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Paper from '@material-ui/core/Paper';

const useStyles = makeStyles(theme => ({
  root: {
    width: '100%',
    marginTop: theme.spacing(3),
    overflowX: 'auto',
  },
  table: {
    minWidth: 650,
  },
}));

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
      //       <strong>sku</strong>: {inventory.sku} ------------
      //       <strong>price</strong>: {inventory.price} ------------
      //       <strong>fnsku</strong>: {inventory.fnsku} ------------
      //       <strong>Amazon Selling</strong>: {inventory.amazon_selling} ------------
      //       <strong>bbs</strong>: {inventory.bbs} ------------
      //       <strong>Inbound</strong>: {inventory.inbound_quantity} ------------
      //       <strong>Reserved Quantity</strong>: {inventory.reserved_quantity} ------------
      //       <strong>Total Quantity</strong>: {inventory.total_quantity} ------------
      //       <strong>Unsellable Qauntity</strong>: {inventory.unsellable_quantity} ------------
      //       <strong>Buy Box Price</strong>: {inventory.buy_box_price} ------------
      //       <strong>Lowest FBA Offer </strong>: {inventory.lowest_fba_offer} ------------
      //       <strong>Lowest FBM Offer </strong>: {inventory.lowest_fbm_offer} ------------
      //       </div>))
      //     }
      //   <hr />
      // </div>
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>SKU</TableCell>
              <TableCell align="right">price</TableCell>
              <TableCell align="right">fnsku</TableCell>
              <TableCell align="right">Total Quantity</TableCell>
              <TableCell align="right">Reserved Quantity</TableCell>
              <TableCell align="right">Amazon Selling</TableCell>
              <TableCell align="right">BBS</TableCell>
              <TableCell align="right">Inbound Quantity</TableCell>
              <TableCell align="right">Unsellable Qauntity</TableCell>
              <TableCell align="right">Buy Box Price</TableCell>
              <TableCell align="right">Lowest FBA Offer</TableCell>
              <TableCell align="right">Lowest FBM Offer</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
          { this.state.inventories.map((inventory, index) => (
            <TableRow key={inventory.sku}>
              <TableCell align="right">{inventory.sku}</TableCell>
              <TableCell align="right">{inventory.price}</TableCell>
              <TableCell align="right">{inventory.fnsku}</TableCell>
              <TableCell align="right">{inventory.total_quantity}</TableCell>
              <TableCell align="right">{inventory.reserved_quantity}</TableCell>
              <TableCell align="right">{inventory.amazon_selling}</TableCell>
              <TableCell align="right">{inventory.bbs}</TableCell>
              <TableCell align="right">{inventory.inbound_quantity}</TableCell>
              <TableCell align="right">{inventory.unsellable_quantity}</TableCell>
              <TableCell align="right">{inventory.buy_box_price}</TableCell>
              <TableCell align="right">{inventory.lowest_fba_offer}</TableCell>
              <TableCell align="right">{inventory.lowest_fbm_offer}</TableCell>
            </TableRow>
          ))}
          </TableBody>
      </Table>
    </Paper>
    );
  }
}
