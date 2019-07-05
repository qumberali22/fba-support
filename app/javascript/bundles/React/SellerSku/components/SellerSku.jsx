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
    // width: '100%',
    // marginTop: theme.spacing(3),
    // overflowX: 'auto',
  },
  table: {
    // minWidth: 650,
  },
}));

export default class SellerSku extends React.Component {
  static propTypes = {
    // inventories: PropTypes.string.isRequired,
  };

  constructor(props) {
    super(props);
    console.log(this.props.inventories)
    this.state = { inventories: this.props.inventories };
  }

  render() {
    return (
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Image</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>SKU</TableCell>
              <TableCell>ASIN</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Fnsku</TableCell>
              <TableCell>Item Quantity</TableCell>
              <TableCell>Reserved Quantity</TableCell>
              <TableCell>Amazon Selling</TableCell>
              <TableCell>BBS</TableCell>
              <TableCell>Inbound Quantity</TableCell>
              <TableCell>Unsellable Qauntity</TableCell>
              <TableCell>Buy Box Price</TableCell>
              <TableCell>Sales Rank</TableCell>
              <TableCell>Cost</TableCell>
              <TableCell>Sales Velocity</TableCell>
              <TableCell>Total FBA Fee</TableCell>
              <TableCell>Lowest FBA Offer</TableCell>
              <TableCell>Lowest FBM Offer</TableCell>
              <TableCell>LAST 1 DAY SALES</TableCell>
              <TableCell>LAST 7 DAY SALES</TableCell>
              <TableCell>LAST 30 DAY SALES</TableCell>
              <TableCell>LAST 60 DAY SALES</TableCell>
              <TableCell>LAST 90 DAY SALES</TableCell>
              <TableCell>LAST 360 DAY SALES</TableCell>
              <TableCell>Available Stock</TableCell>
              <TableCell>SDR</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
          { this.state.inventories.map((inventory, index) => (
            <TableRow key={index}>
              <TableCell>{inventory.id}</TableCell>
              <TableCell><img src ={inventory.small_image}/></TableCell>
              <TableCell>{inventory.item_name}</TableCell>
              <TableCell>{inventory.sku}</TableCell>
              <TableCell>{inventory.asin}</TableCell>
              <TableCell>{inventory.price}</TableCell>
              <TableCell>{inventory.fnsku}</TableCell>
              <TableCell>{inventory.item_quantity}</TableCell>
              <TableCell>{inventory.reserved_quantity}</TableCell>
              <TableCell>{String(inventory.amazon_selling)}</TableCell>
              <TableCell>{inventory.bbs}</TableCell>
              <TableCell>{inventory.inbound_quantity}</TableCell>
              <TableCell>{inventory.unsellable_quantity}</TableCell>
              <TableCell>{inventory.buy_box_price}</TableCell>
              <TableCell>{inventory.sales_rank}</TableCell>
              <TableCell>{inventory.cost}</TableCell>
              <TableCell>{inventory.sales_velocity_for}</TableCell>
              <TableCell>{inventory.total_fba_fee}</TableCell>
              <TableCell>{inventory.lowest_fba_offer}</TableCell>
              <TableCell>{inventory.lowest_fbm_offer}</TableCell>
              <TableCell>{inventory.last1daysales}</TableCell>
              <TableCell>{inventory.last7daysales}</TableCell>
              <TableCell>{inventory.last30daysales}</TableCell>
              <TableCell>{inventory.last60daysales}</TableCell>
              <TableCell>{inventory.last90daysales}</TableCell>
              <TableCell>{inventory.last360daysales}</TableCell>
              <TableCell>AVAILABLE STOCK HERE</TableCell>
              <TableCell>SDR HERE</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
    );
  }
}
