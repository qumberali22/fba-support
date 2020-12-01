import React ,{Component} from 'react';
import {PageHeader, Select, Pagination, Row, Col , Button , Spin , Tooltip, Icon , Modal, Input} from 'antd';
import {AgGridReact} from 'ag-grid-react';
import moment from 'moment';

const {Option} = Select;
const {confirm} =Modal


class IncommingPosComponent extends Component{

    componentDidMount(){
        const {getAddresses} = this.props;
        getAddresses()
    }

    toggleAffiliate = (showAffiliate) =>{
        if(showAffiliate){
            setAffiliateText('Show All');
        }else {
            setAffiliateText('Show AffiliateManager')
        }
    }

    showRemoveFromAffiliate = (poId , po_code) => {
        const {addPOSIndecies , getAddresses} = this.props;
        confirm({
            okText : 'Yes',
            cancelText : 'Cancel',
            title : `Are yo sure you want to mark PO (${po_code}) as received ?`,
            onOk() {
                addPOSIndecies(poId);
                getAddresses();
            },
            onCancel(){
            }
        });
    }
    columnDefinitions =[
        {
            width : 35,
            headerCheckboxSelection : false,
        },
        {
            headerName : 'Warehouse Title',
            field : 'ship_to.title',
            cellRenderer : ({value })=>{
                if(value){
                    return value;
                }else{
                    return 'N/A'
                }
            }
        },
        {
            headerName : 'PO #',
            field : 'po_code||po_name',
            cellRenderer : ({data})=>{
                const {po_code , po_name} = data;
                let value;
                po_code ? value= po_code : value=po_name;
                if(value){
                    return value;
                }else{
                    return 'N/A'
                }
            }
        },
        {
            headerName : 'Username',
            field : 'vendor.user.full_name',
            cellRenderer : ({value}) => {
                if(value){
                    return value
                }else{
                    return 'N/A';
                }
            }
        },
        {
            headerName : 'Email',
            field : 'vendor.user.email',
            cellRenderer : ({value}) => {
                if(value){
                    return value
                }else{
                    return 'N/A';
                }
            }
        },
        {
            headerName : 'Order ID',
            field : 'order_id',
            cellRenderer : ({value}) => {
                if(value){
                    return value
                }else{
                    return 'N/A'
                }
            }
        },
        {
            headerName : 'Actions',
            width : 150,
            sortable : false,
            pinned : 'right',
            cellRendererFramework : (params) => {
                const {data} = params;
                const {id , received_at , po_code , po_name} = data;
                let value ;
                po_code ? value=po_code : value = po_name;
                return (
                    <div>
                        {received_at ? 
                            <Tooltip title="Marked As Received">
                                <Button
                                    disabled
                                    style={{width : 40 , marginRight : 5}}
                                    size = "small"
                                >
                                    <Icon type="check"/>
                                </Button>
                            </Tooltip> 
                            : 
                            <Tooltip title="Mark As Receive">
                                <Button
                                    style={{width : 40 , marginRight : 5}}
                                    size = "small"
                                    onClick={() => this.showRemoveFromAffiliate(id , value)}
                                >
                                    <Icon type="check"/>
                                </Button>
                            </Tooltip>
                        }
                    </div>
                )
            }
        },
        {
            headerName : 'Received_At',
            width : 170,
            field : 'received_at',
            cellRenderer : ({value}) =>{
                if(value){
                    return moment(value).format('MMM, DD YYYY hh:mm:ss')
                }else{
                    return null
                }
            }
        }
    ]
    gridReady = (params) => {
        window.grid = params;
        this.gridApi = params.api;
        this.columnApi = params.columnApi;
    }
    onPageSizeChange = (current, per_page) => {
        const {setPageNumber , setPageSize , getAddresses} = this.props;
        setPageNumber(1);
        setPageSize(per_page);
        getAddresses();
    }
    onPageChange = (pageNumber) => {
        const {setPageNumber , getAddresses} = this.props;
        setPageNumber(pageNumber);
        getAddresses();
    }
    handleRoleFilter = (value) => {
        console.log(value);
        const {setRoleFilter,getAddresses} = this.props;
        setRoleFilter(value);
        getAddresses();
    }
    setKeywordFilter = _.debounce(({target : {value}})=>{
        const {setKeywordFilter , getAddresses} =  this.props;

        const keyword = value;

        setKeywordFilter(keyword);
        getAddresses()

    } , 500);

    render(){
        const {addresses , pending_po_indices , pagination , fetching} = this.props;
        return (
            <div id='incomming-pos' style={{height : '100%' , marginLeft : '-20px' , marginRight : '-20px' }}>
                <PageHeader 
                    style ={{height : '54px'}}
                    title="Incomming POS"
                    extra ={
                        [
                            <Select 
                                key='1'
                                style={{width : '180px' , marginRight : 10}}
                                placeholder = 'Search By Address'
                                onChange={this.handleRoleFilter}
                                allowClear
                            >
                                {
                                    addresses.map((item )=>{
                                        const {title ,id} = item;
                                        return (
                                            <Option key={id} value={id}>{title}</Option>
                                        );
                                    })
                                }
                            </Select>,
                            <Input 
                                suffix ={
                                    <Tooltip title="OrderId/PoNumber/CustomerName/CustomerEmail">
                                        <Icon type="question-circle"/>
                                    </Tooltip>
                                }
                                key = '2'
                                placeholder = "Search"
                                style={{width : '180px' , marginRight : 10}}
                                onChange ={(e)=>{
                                    e.persist();
                                    this.setKeywordFilter(e);
                                }}
                            />

                        ]
                    } 
                />
                <Spin tip="Loading ....." spinning={fetching} size="large">
                    <div className="ag-theme-balham" style={{height : '100%' , padding : '10px'}}>
                        <AgGridReact 
                            reactNext ={true}
                            onGridReady={this.gridReady}
                            deltaRowDataMode={false}
                            animateRows={true}
                            columnDefs={this.columnDefinitions}
                            rowData={pending_po_indices}
                            rowHeight={30}
                            enableCellTextSelection={true}
                            getRowNodeId={({ id }) => id}
                            pagination={false}
                            suppressRowClickSelection={true}
                            suppressPaginationPanel={true}
                            suppressScrollOnNewData={true}
                        />
                    </div>
                </Spin>
            
                <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
                    <Row gutter={24}>
                    <Col span={22}>
                        <Pagination
                            style={{ float: 'right' }}
                            current={pagination.page}
                            defaultPageSize={pagination.per_page ? pagination.per_page : 5}
                            pageSizeOptions={['25', '30', '35']}
                            showSizeChanger
                            onShowSizeChange={this.onPageSizeChange}
                            showQuickJumper
                            total={20}
                            onChange={this.onPageChange}
                        />
                    </Col>
                    <Col span={1}>
                        <div>
                        <Button onClick={this.refreshGrid} key='2' type='primary' icon='reload'></Button>
                        </div>
                    </Col>
                    </Row>
              </div>
            </div>
        )
    }
};


export default IncommingPosComponent;