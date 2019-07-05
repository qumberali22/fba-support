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
              <TableCell align="right">Price</TableCell>
              <TableCell align="right">Fnsku</TableCell>
              <TableCell align="right">Item Quantity</TableCell>
              <TableCell align="right">Reserved Quantity</TableCell>
              <TableCell align="right">Amazon Selling</TableCell>
              <TableCell align="right">BBS</TableCell>
              <TableCell align="right">Inbound Quantity</TableCell>
              <TableCell align="right">Unsellable Qauntity</TableCell>
              <TableCell align="right">Buy Box Price</TableCell>
              <TableCell align="right">Sales Rank</TableCell>
              <TableCell align="right">Cost</TableCell>
              <TableCell align="right">Sales Velocity</TableCell>
              <TableCell align="right">Total FBA Fee</TableCell>
              <TableCell align="right">Lowest FBA Offer</TableCell>
              <TableCell align="right">Lowest FBM Offer</TableCell>
              <TableCell align="right">LAST 1 DAY SALES</TableCell>
              <TableCell align="right">LAST 7 DAY SALES</TableCell>
              <TableCell align="right">LAST 30 DAY SALES</TableCell>
              <TableCell align="right">LAST 60 DAY SALES</TableCell>
              <TableCell align="right">LAST 90 DAY SALES</TableCell>
              <TableCell align="right">LAST 360 DAY SALES</TableCell>
              <TableCell align="right">Available Stock</TableCell>
              <TableCell align="right">SDR</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
          { this.state.inventories.map((inventory, index) => (
            <TableRow key={index}>
              <TableCell align="right">{inventory.id}</TableCell>
              <TableCell align="right"><img src ={inventory.small_image}/></TableCell>
              <TableCell align="right">{inventory.item_name}</TableCell>
              <TableCell align="right">{inventory.sku}</TableCell>
              <TableCell align="right">{inventory.asin}</TableCell>
              <TableCell align="right">{inventory.price}</TableCell>
              <TableCell align="right">{inventory.fnsku}</TableCell>
              <TableCell align="right">{inventory.item_quantity}</TableCell>
              <TableCell align="right">{inventory.reserved_quantity}</TableCell>
              <TableCell align="right">{String(inventory.amazon_selling)}</TableCell>
              <TableCell align="right">{inventory.bbs}</TableCell>
              <TableCell align="right">{inventory.inbound_quantity}</TableCell>
              <TableCell align="right">{inventory.unsellable_quantity}</TableCell>
              <TableCell align="right">{inventory.buy_box_price}</TableCell>
              <TableCell align="right">{inventory.sales_rank}</TableCell>
              <TableCell align="right">{inventory.cost}</TableCell>
              <TableCell align="right">{inventory.sales_velocity_for}</TableCell>
              <TableCell align="right">{inventory.total_fba_fee}</TableCell>
              <TableCell align="right">{inventory.lowest_fba_offer}</TableCell>
              <TableCell align="right">{inventory.lowest_fbm_offer}</TableCell>
              <TableCell align="right">{inventory.last1daysales}</TableCell>
              <TableCell align="right">{inventory.last7daysales}</TableCell>
              <TableCell align="right">{inventory.last30daysales}</TableCell>
              <TableCell align="right">{inventory.last60daysales}</TableCell>
              <TableCell align="right">{inventory.last90daysales}</TableCell>
              <TableCell align="right">{inventory.last360daysales}</TableCell>
              <TableCell align="right">AVAILABLE STOCK HERE</TableCell>
              <TableCell align="right">SDR HERE</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
    );
  }
}
