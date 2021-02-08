import React, { Component } from 'react';
import { PageHeader, Spin } from 'antd';


class InventoryGrid extends Component {

	componentDidMount() {
		const { something } = this.props || {};
		// console.log('these are the props: ', this.props)
		something();
	}

	render() {
		const { fetching } = this.props || {};
		return <>
			<div id='inventory-grid' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
				<PageHeader
					style={{ height: '56px' }}
					title="Lister Inventory"
				/>
				{/* <div style={{ height: 'calc(100% - 56px)' }}>
					<Spin tip="Loading ..." spinning={fetching} size="large">
						<div className="ag-theme-balham">

						</div>

					</Spin>

				</div> */}
			</div>
		</>
	}
}

export default InventoryGrid;