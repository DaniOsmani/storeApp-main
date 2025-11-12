import React, { useEffect } from "react";
import { 
  Box, 
  Button, 
  Container, 
  Heading, 
  Table, 
  Tbody, 
  Td, 
  Th, 
  Thead, 
  Tr, 
  VStack, 
  Text, 
  useToast,
  Card,
  CardBody,
  Badge,
  HStack,
  Icon,
  useColorModeValue,
  Stack,
  Divider,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription
} from "@chakra-ui/react";
import { useOrderStore } from "../store/order";
import { useAuthStore } from "../store/auth";
import { useNavigate } from "react-router-dom";
import { FiShoppingBag, FiCalendar, FiDollarSign, FiTrash2, FiPackage } from "react-icons/fi";

const OrderHistoryPage = () => {
  const { orders, fetchMyOrders, deleteOrder } = useOrderStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const toast = useToast();

  const bgColor = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const tableHeaderBg = useColorModeValue("gray.50", "gray.700");
  const tableBorderColor = useColorModeValue("gray.200", "gray.600");

  useEffect(() => {
    if (!user) {
      navigate("/login");
    } else {
      fetchMyOrders();
    }
  }, [user, fetchMyOrders, navigate]);

  const handleDeleteOrder = async (orderId) => {
    const { success, message } = await deleteOrder(orderId);
    if (success) {
      toast({ title: "Order deleted", status: "success", isClosable: true });
    } else {
      toast({ title: "Error", description: message, status: "error", isClosable: true });
    }
  };

  return (
    <Container maxW="container.xl" py={12}>
      <VStack spacing={8}>
        {/* Header Section */}
        <Box textAlign="center" w="full">
          <HStack justifyContent="center" spacing={3} mb={4}>
            <Icon as={FiShoppingBag} boxSize={8} color="blue.500" />
            <Heading as="h1" size="2xl" color="gray.700" fontWeight="bold">
              Order History
            </Heading>
          </HStack>
          <Text color="gray.600" fontSize="lg">
            Track and manage your previous orders
          </Text>
        </Box>

        {/* Orders Content */}
        {orders.length === 0 ? (
          <Card w="full" bg={bgColor} borderColor={borderColor} borderWidth="1px" shadow="lg">
            <CardBody>
              <Alert status="info" borderRadius="lg" bg="blue.50" borderColor="blue.200">
                <AlertIcon color="blue.500" />
                <Box>
                  <AlertTitle color="blue.800">No Orders Found!</AlertTitle>
                  <AlertDescription color="blue.600">
                    You haven't placed any orders yet. Start shopping to see your order history here.
                  </AlertDescription>
                </Box>
              </Alert>
            </CardBody>
          </Card>
        ) : (
          <Card w="full" bg={bgColor} borderColor={borderColor} borderWidth="1px" shadow="xl" borderRadius="2xl">
            <CardBody p={0}>
              <Box overflowX="auto">
                <Table variant="simple" size="lg">
                  <Thead bg={tableHeaderBg}>
                    <Tr>
                      <Th 
                        borderColor={tableBorderColor} 
                        color="gray.700" 
                        fontWeight="bold" 
                        fontSize="sm"
                        py={6}
                      >
                        <HStack spacing={2}>
                          <Icon as={FiPackage} />
                          <Text>Order ID</Text>
                        </HStack>
                      </Th>
                      <Th 
                        borderColor={tableBorderColor} 
                        color="gray.700" 
                        fontWeight="bold" 
                        fontSize="sm"
                        py={6}
                      >
                        <HStack spacing={2}>
                          <Icon as={FiCalendar} />
                          <Text>Date</Text>
                        </HStack>
                      </Th>
                      <Th 
                        borderColor={tableBorderColor} 
                        color="gray.700" 
                        fontWeight="bold" 
                        fontSize="sm"
                        py={6}
                      >
                        Items
                      </Th>
                      <Th 
                        borderColor={tableBorderColor} 
                        color="gray.700" 
                        fontWeight="bold" 
                        fontSize="sm"
                        py={6}
                      >
                        <HStack spacing={2}>
                          <Icon as={FiDollarSign} />
                          <Text>Total</Text>
                        </HStack>
                      </Th>
                      <Th 
                        borderColor={tableBorderColor} 
                        color="gray.700" 
                        fontWeight="bold" 
                        fontSize="sm"
                        py={6}
                      >
                        Actions
                      </Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {orders.map((order, index) => (
                      <Tr 
                        key={order._id} 
                        _hover={{ bg: useColorModeValue("gray.50", "gray.700") }}
                        transition="background-color 0.2s"
                      >
                        <Td borderColor={tableBorderColor} py={6}>
                          <Text 
                            fontFamily="mono" 
                            fontSize="sm" 
                            color="gray.600"
                            bg="gray.100"
                            px={3}
                            py={1}
                            borderRadius="md"
                            display="inline-block"
                          >
                            #{order._id.slice(-8)}
                          </Text>
                        </Td>
                        <Td borderColor={tableBorderColor} py={6}>
                          <Text color="gray.700" fontSize="sm">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </Text>
                          <Text color="gray.500" fontSize="xs">
                            {new Date(order.createdAt).toLocaleTimeString()}
                          </Text>
                        </Td>
                        <Td borderColor={tableBorderColor} py={6}>
                          <Stack spacing={1}>
                            {order.orderItems.map((item, itemIndex) => (
                              <Box key={item.product}>
                                <HStack spacing={2} flexWrap="wrap">
                                  <Text fontSize="sm" color="gray.700" fontWeight="medium">
                                    {item.name}
                                  </Text>
                                  <Badge colorScheme="blue" fontSize="xs" borderRadius="full">
                                    x{item.qty}
                                  </Badge>
                                </HStack>
                                {itemIndex < order.orderItems.length - 1 && (
                                  <Divider my={1} />
                                )}
                              </Box>
                            ))}
                          </Stack>
                        </Td>
                        <Td borderColor={tableBorderColor} py={6}>
                          <Text 
                            fontSize="lg" 
                            fontWeight="bold" 
                            color="green.600"
                          >
                            ${order.totalPrice.toFixed(2)}
                          </Text>
                        </Td>
                        <Td borderColor={tableBorderColor} py={6}>
                          <Button 
                            colorScheme="red" 
                            size="sm" 
                            leftIcon={<FiTrash2 />}
                            onClick={() => handleDeleteOrder(order._id)}
                            variant="outline"
                            _hover={{
                              bg: "red.50",
                              borderColor: "red.300",
                              transform: "translateY(-1px)"
                            }}
                            transition="all 0.2s"
                            borderRadius="lg"
                          >
                            Delete
                          </Button>
                        </Td>
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </Box>
            </CardBody>
          </Card>
        )}
      </VStack>
    </Container>
  );
};

export default OrderHistoryPage;