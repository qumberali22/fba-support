import React from "react";
import list from "../../../../../assets/images/guide/list.svg";

class ListGuide extends React.Component {
  render() {
    console.log("PROPS: ", this.props);

    return (
      <div className="mt-30">
        <div className="row" style={{ margin: 0 }}>
          <div className="col-md-5">
            <h2 className="guidelist-h2">{this.props.heading}</h2>
            <ul className="guide-list">
              {this.props.listview.map((value, i) => {
                return (
                  <li className="guide-item" key={i}>
                    <img src={list} />
                    {value}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="col-md-7">
            <div className="list_guide_img">
              <img className="mx-100" src={this.props.Image} />
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default ListGuide;
