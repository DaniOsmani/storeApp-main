import {
    Box,
    Button,
    Container,
    Heading,
    HStack,
    Image,
    Text,
    VStack,
    useToast,
  } from "@chakra-ui/react";
  import React from "react";
import { useProductStore } from "../store/product";
import { useOrderStore } from "../store/order";
import { useAuthStore } from "../store/auth";
  
const CartPage = () => {
  const { cart, removeFromCart, updateCartQuantity, setProducts, clearCart } = useProductStore();
  const { placeOrder } = useOrderStore();
  const { user } = useAuthStore();
  const toast = useToast();

  const handleQuantityChange = (productId, quantity) => {
    if (quantity < 1) return;
    updateCartQuantity(productId, quantity);
  };

  const handleBuyNow = async () => {
    if (!user) {
      toast({
        title: "Login required",
        description: "Please login to place an order.",
        status: "warning",
        isClosable: true,
      });
      return;
    }
    if (cart.length === 0) {
      toast({
        title: "Error",
        description: "Your cart is empty!",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    // Prepare order items for backend, ensure quantity is a number
    const orderItems = cart.map(item => ({
      name: item.name,
      qty: Number(item.quantity),
      image: item.image,
      price: item.price,
      product: item._id,
    }));
    const totalPrice = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const { success, message } = await placeOrder(orderItems, totalPrice);
    if (success) {
      toast({
        title: "Order Placed!",
        description: "Thank you for your purchase!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      setProducts([]);
      clearCart();
    } else {
      toast({
        title: "Error",
        description: message || "Order failed.",
        status: "error",
        isClosable: true,
      });
    }
  };

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <Container maxW={"container.md"} py={12}>
      <Heading mb={6}>Shopping Cart 🛒</Heading>
      {cart.length === 0 ? (
        <Text fontSize={"xl"}>Your cart is empty.</Text>
      ) : (
        <VStack spacing={4} align="stretch">
          {cart.map((item) => (
            <HStack key={item._id} spacing={4} align="start">
              {/* Product Image */}
                <Image
                  src={item.image}
                  alt={item.name}
                  boxSize="100px"
                  objectFit="cover"
                  borderRadius="md"
                />
  
                <Box flex={1}>
                  {/* Product Name and Price */}
                  <Text fontWeight={"bold"}>{item.name}</Text>
                  <Text>Price: ${item.price}</Text>
                  <Text>Subtotal: ${(item.price * item.quantity).toFixed(2)}</Text>
                </Box>
  
                <HStack>
                  {/* Quantity Controls */}
                  <Button
                    size="sm"
                    onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                  >
                    -
                  </Button>
                  <Text>{item.quantity}</Text>
                  <Button
                    size="sm"
                    onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                  >
                    +
                  </Button>
                </HStack>
  
                {/* Remove Product Button */}
                <Button
                  size="sm"
                  colorScheme="red"
                  onClick={() => removeFromCart(item._id)}
                >
                  Remove
                </Button>
              </HStack>
            ))}
            {/* Total Price */}
            <Text fontWeight={"bold"} fontSize={"lg"} mt={4}>
              Total: ${total.toFixed(2)}
            </Text>
  
            {/* Buy Now Button */}
            <Button
              colorScheme="blue"
              size="lg"
              onClick={handleBuyNow}
              mt={6}
              alignSelf="center"
            >
              Buy Now
            </Button>
          </VStack>
        )}
      </Container>
    );
  };
  
  export default CartPage;
  