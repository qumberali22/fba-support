import React from 'react';
import { Drawer, Avatar, Card, Radio, Spin } from 'antd';
import moment from 'moment';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatDefaultCurrency } from '../../../../utils/format';

const ProductDetailGraph = ({ isProductDetailModalOpen, onClose, Products, selectedData, setGraphFilter, getProductDetail }) => {
  const { asin, imageUrl, title, sellerSku, userId } = selectedData || {};
  const { productDetails, fetching } = Products;

  const onChangeFilter = ({ target: { value } }) => {
    if (value == '24h') {
      value = moment().subtract(24, 'hours').toDate();
    }
    else if (value == 'week') {
      value = moment().subtract(1, 'week').toDate();
    }

    setGraphFilter({ key: 'startDate', value });
    getProductDetail({ userId, sellerSku });
  }

  return (
    <Drawer
      visible={isProductDetailModalOpen}
      width='60%'
      onClose={onClose}
      style={{ marginTop: '55px' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          marginBottom: '24px'
        }}>
        <div>
          <a href={`https://www.amazon.com/gp/product/${asin}`} target="_blank">
            <Avatar
              shape='square'
              size={120}
              src={imageUrl ? `https://images-na.ssl-images-amazon.com/images/I/${imageUrl}` : '/assets/no-image.png'}
              icon="inbox"
            />
          </a>
        </div>
        <div
          style={{
            margin: '24px',
            fontSize: 'unset'
          }}>
          <a target='_blank' href={`https://www.amazon.com/gp/product/${asin}`}>{title}</a>
          <p>
            <strong>ASIN:</strong> {asin}<br/>
            <strong>Seller Sku:</strong> {sellerSku}
          </p>
        </div>
      </div>
      <Spin spinning={fetching}>
        <Card
          title='Price History Stats'
          size='small'
          extra={
            <Radio.Group
              defaultValue='24h'
              buttonStyle='solid'
              onChange={onChangeFilter}
              size='small'>
              <Radio.Button value='24h'>Last 24h</Radio.Button>
              <Radio.Button value='week'>Last Week</Radio.Button>
            </Radio.Group>
          }>
          <div>
            <ResponsiveContainer
              width='100%'
              height={250}>
              <LineChart
                data={productDetails}>
                <XAxis
                  dataKey='createdAt'
                  tickFormatter={(createdAt) => moment(createdAt).format('HH:mm')}
                  reversed={true}
                />
                <YAxis
                  domain={[() => 0, dataMax => (Math.round(dataMax * 1.5))]}
                  tickFormatter={(price) => formatDefaultCurrency({ value: price })}
                />
                <Tooltip
                  labelFormatter={(createdAt) => moment(createdAt).format('LLL')}
                  formatter={(value, name) => [formatDefaultCurrency({ value }), name]}
                />
                <Legend />
                <Line
                  dot={false}
                  strokeWidth='2'
                  name='Max. price'
                  dataKey='maximumSellPrice'
                  stroke='#bc5090'
                />
                <Line
                  dot={false}
                  strokeWidth='2'
                  name='Price'
                  dataKey='newPrice'
                  stroke='#ffa600'
                />
                <Line
                  dot={false}
                  strokeWidth='2'
                  name='Buybox price'
                  dataKey='buyBoxPrice'
                  stroke='#003f5c'
                />
                <Line
                  dot={false}
                  strokeWidth='2'
                  name='Min. price'
                  dataKey='minimumSellPrice'
                  stroke='#ff6361'
                />
                <Line
                  dot={false}
                  strokeWidth='2'
                  name='Lowest offer price'
                  dataKey='lowestOfferPrice'
                  stroke='#58508d'
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </Spin>
    </Drawer>
  )
}

export default ProductDetailGraph;
