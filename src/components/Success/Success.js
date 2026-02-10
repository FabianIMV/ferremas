import React, { useEffect, useState, useContext } from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import './Success.css';
import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';
import { Puff as Loader } from 'react-loader-spinner';
import './Success.css';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import CartContext from '../Cart/CartContext';

const lambdaClient = new LambdaClient({
  region: 'us-east-1',
  credentials: {
    accessKeyId: process.env.REACT_APP_AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.REACT_APP_AWS_SECRET_ACCESS_KEY,
  },
});

async function updateStock(name, quantity) {
  const params = {
    FunctionName: 'manejaStock',
    Payload: JSON.stringify({ name, quantity }),
  };

  try {
    const response = await lambdaClient.send(new InvokeCommand(params));
    console.log('Stock updated for product:', name);
  } catch (error) {
    console.log('Error updating stock for product:', name, error);
  }
}

const Success = () => {
  const [status, setStatus] = useState(null);
  const [buyOrder, setBuyOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authCode, setAuthCode] = useState(null);
  const location = useLocation();
  const token = new URLSearchParams(location.search).get('token_ws');
  const { cart, setCart } = useContext(CartContext);

  const updateStockAndClearCart = async () => {
    for (const product of cart) {
      try {
        await updateStock(product.name, product.quantity);
        console.log('Stock updated for product:', product.name);
      } catch (error) {
        console.log('Error updating stock for product:', product.name, error);
      }
    }
    setCart([]);
  };
  useEffect(() => {
    console.log('Invoking lambda with token:', token);
    const invokeTransaction = async () => {
      try {
        const response = await lambdaClient.send(new InvokeCommand({
          FunctionName: 'webpay-transaction-result',
          Payload: JSON.stringify({ token }),
        }));
        console.log('Lambda response:', response);
        const result = JSON.parse(new TextDecoder().decode(response.Payload));
        console.log('Lambda result:', result);
        setStatus(result.body.status);
        setBuyOrder(result.body.buy_order);
        setAuthCode(result.body.authorization_code);
        setLoading(false);

        if (result.body.status === 'AUTHORIZED') {
          updateStockAndClearCart();
        }
      } catch (err) {
        console.log('Lambda invocation error:', err);
        setLoading(false);
      }
    };
    invokeTransaction();
  }, [token]);

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader">
        <Loader
          type="Puff"
          color="#00BFFF"
          height={100}
          width={100}
          timeout={3000}
        />
      </div>
      </div>
    );
  }

  return (
    <Container>
      <Row className="justify-content-md-center">
        <Col md={6}>
          <div className="text-center">
            {status === 'AUTHORIZED' ? (
              <>
              <FaCheckCircle size={50} color="green" /> 
                <h2>¡Compra Exitosa!</h2>
                <p>Gracias por tu compra. Tu pedido está siendo procesado y te llegará pronto.
                </p>
                <p>N° Orden de compra: {buyOrder}</p>
                <p>Codigo de autorización: {authCode}</p>
              </>
            ) : (
              <>
              <FaTimesCircle size={50} color="red"/>
                <h2>Algo salió mal</h2>
                <p>Por favor, intenta realizar la compra de nuevo.</p>
              </>
            )}
            <Button variant="primary">
              <Link to="/" style={{ color: '#fff' }}>Volver a la página principal</Link>
            </Button>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default Success;