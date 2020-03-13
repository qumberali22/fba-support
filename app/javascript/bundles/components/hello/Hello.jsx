import React from 'react';
import {Button} from 'antd';
// import {setIncrement, getHello, setDecrement} from '../../actions/hello';

class Hello extends React.Component {
  
  increment = () => {
   const { setIncrement, getHello } = this.props;
   setIncrement(),
   getHello()
  }
  decrement = () => {
    const { setDecrement, getHello } = this.props;
    setDecrement(),
    getHello()
  }
  render() {
    return (
      <div>
              <h1>
                <Button onClick={this.increment}>Increment</Button>
                </h1>
                <h1>
                <Button onClick={this.decrement}>Decrement</Button>
                </h1>  
               <p>{this.props.hello.count}</p>
      </div>
 
    );
}}

export default Hello;