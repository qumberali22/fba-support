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
    console.log(this.props.data_hash)
    this.state = { inventories: this.props.data_hash.inventories,
                  order_handling_total: this.props.data_hash.order_handling_total,
                  weight_handling_total: this.props.data_hash.weight_handling_total,
                  break_even: this.props.data_hash.break_even,
                  referral_fee: this.props.data_hash.referral_fee,
                  pick_pack: this.props.data_hash.pick_pack,
                  net_total: this.props.data_hash.net_total,
                  margin: this.props.data_hash.margin,
                  cogs: this.props.data_hash.cogs};
  }

  render() {
    return (
      <Paper>
        <span className="menu navigation-menu" style={{ fontWeight: 'bold' } }> Order Handling Fee: {this.state.order_handling_total}</span>
        <br/>
        <span className="anotherclass" style={{ fontWeight: 'bold' } }> Weight Handling Fee: {this.state.weight_handling_total}</span>
        <br/>
        <span className="anotherclass" style={{ fontWeight: 'bold' } }> Break Even: {this.state.break_even}</span>
        <br/>
        <span className="anotherclass" style={{ fontWeight: 'bold' } }> Referral Fee: {this.state.referral_fee}</span>
        <br/>
        <span className="anotherclass" style={{ fontWeight: 'bold' } }> Pick Pack : {this.state.pick_pack}</span>
        <br/>
        <span className="anotherclass" style={{ fontWeight: 'bold' } }> Net Total : {this.state.net_total}</span>
        <br/>
        <span className="anotherclass" style={{ fontWeight: 'bold' } }> Net Total : {this.state.margin}</span>
        <br/>
        <span className="anotherclass" style={{ fontWeight: 'bold' } }> COGS : {this.state.cogs}</span>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Image</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>SKU</TableCell>
              <TableCell>ASIN</TableCell>
              <TableCell>List Price</TableCell>
              <TableCell>My Price</TableCell>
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
              <TableCell>Profit</TableCell>
              <TableCell>Min Price</TableCell>
              <TableCell>Max Price</TableCell>
              <TableCell>Lowest Offer Price</TableCell>
              <TableCell>Stock Available in last 30 days(days)</TableCell>
              <TableCell>Re-Order Units</TableCell>
              <TableCell>Excess Units</TableCell>
              <TableCell>Lowest FBA Offer</TableCell>
              <TableCell>Lowest FBM Offer</TableCell>
              <TableCell>LAST 1 DAY SALES</TableCell>
              <TableCell>LAST 7 DAY SALES</TableCell>
              <TableCell>LAST 30 DAY SALES</TableCell>
              <TableCell>LAST 60 DAY SALES</TableCell>
              <TableCell>LAST 90 DAY SALES</TableCell>
              <TableCell>LAST 360 DAY SALES</TableCell>
              <TableCell>ESTIMATED PROFIT FOR 7 DAYS</TableCell>
              <TableCell>ESTIMATED PROFIT FOR 10 DAYS</TableCell>
              <TableCell>ESTIMATED PROFIT FOR 360 DAYS</TableCell>
              <TableCell>ESTIMATED FULFILLMENT FEE</TableCell>
              <TableCell>ESTIMATED ORDER HANDLING FEE</TableCell>
              <TableCell>ESTIMATED WEIGHT HANDLING</TableCell>
              <TableCell>ESTIMATED PICK PACK FEE</TableCell>
              <TableCell>ESTIMATED REFERRAL FEE</TableCell>
              <TableCell>BREAK EVEN</TableCell>
              <TableCell>Stock Days Remaining</TableCell>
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
              <TableCell>{inventory.list_price}</TableCell>
              <TableCell>{inventory.my_price}</TableCell>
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
              <TableCell>{inventory.profit}</TableCell>
              <TableCell>{inventory.min_price}</TableCell>
              <TableCell>{inventory.max_price}</TableCell>
              <TableCell>{inventory.lowest_offer_price}</TableCell>
              <TableCell>{inventory.days_of_sale}</TableCell>
              <TableCell>{inventory.reorder_quantity}</TableCell>
              <TableCell>{inventory.excess_units}</TableCell>
              <TableCell>{inventory.lowest_fba_offer}</TableCell>
              <TableCell>{inventory.lowest_fbm_offer}</TableCell>
              <TableCell>{inventory.last1daysales}</TableCell>
              <TableCell>{inventory.last7daysales}</TableCell>
              <TableCell>{inventory.last30daysales}</TableCell>
              <TableCell>{inventory.last60daysales}</TableCell>
              <TableCell>{inventory.last90daysales}</TableCell>
              <TableCell>{inventory.last360daysales}</TableCell>
              <TableCell>{inventory.estimated_profit_for_7_days}</TableCell>
              <TableCell>{inventory.estimated_profit_for_10_days}</TableCell>
              <TableCell>{inventory.estimated_profit_for_30_days}</TableCell>
              <TableCell>{inventory.expected_fullfillment_fee}</TableCell>
              <TableCell>{inventory.expected_order_handling_fee}</TableCell>
              <TableCell>{inventory.expected_weight_handling_fee}</TableCell>
              <TableCell>{inventory.expected_pick_pack_fee}</TableCell>
              <TableCell>{inventory.expected_referral_fee}</TableCell>
              <TableCell>{inventory.break_even}</TableCell>
              <TableCell>{inventory.stock_days_remaining}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
    );
  }
}
