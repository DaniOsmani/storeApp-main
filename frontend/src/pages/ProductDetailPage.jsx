import React, { useEffect, useState } from "react";
import { 
  Box, 
  Button, 
  Heading, 
  Image, 
  Text, 
  VStack, 
  Spinner, 
  Container,
  Badge,
  Divider,
  Stack,
  useColorModeValue,
  Icon
} from "@chakra-ui/react";
import { useProductStore } from "../store/product";
import { useAuthStore } from "../store/auth";
import { useToast } from "@chakra-ui/react";
import { useParams } from "react-router-dom";
import { FiShoppingCart, FiTag, FiPackage } from "react-icons/fi";

const ProductDetailPage = () => {
  const { addToCart } = useProductStore();
  const { user } = useAuthStore();
  const toast = useToast();
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const bgColor = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const textColor = useColorModeValue("gray.600", "gray.400");

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        if (data.success && data.data) {
          setProduct(data.data);
        } else {
          setError("Product not found.");
        }
      } catch (err) {
        setError("Failed to fetch product.");
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <Container maxW="container.lg" py={12}>
        <VStack spacing={4}>
          <Spinner size="xl" thickness="4px" speed="0.65s" color="blue.500" />
          <Text color={textColor}>Loading product details...</Text>
        </VStack>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxW="container.lg" py={12}>
        <Box
          bg="red.50"
          borderColor="red.200"
          borderWidth="1px"
          borderRadius="lg"
          p={6}
          textAlign="center"
        >
          <Text color="red.600" fontSize="lg" fontWeight="medium">
            {error}
          </Text>
        </Box>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container maxW="container.lg" py={12}>
        <Box
          bg="gray.50"
          borderColor="gray.200"
          borderWidth="1px"
          borderRadius="lg"
          p={6}
          textAlign="center"
        >
          <Text color="gray.600" fontSize="lg">
            Product not found.
          </Text>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxW="container.lg" py={8}>
      <Box
        bg={bgColor}
        borderWidth="1px"
        borderColor={borderColor}
        borderRadius="2xl"
        overflow="hidden"
        shadow="xl"
        _hover={{ shadow: "2xl" }}
        transition="all 0.3s"
      >
        <VStack spacing={0} align="stretch">
          {/* Product Image */}
          <Box position="relative" overflow="hidden" bg="gray.50">
            <Image
              src={product.image}
              alt={product.name}
              w="full"
              h="400px"
              objectFit="contain"
              objectPosition="center"
              transition="transform 0.3s"
              _hover={{ transform: "scale(1.02)" }}
              fallbackSrc="https://via.placeholder.com/400x400/E2E8F0/718096?text=No+Image"
              loading="lazy"
              onError={(e) => {
                e.target.style.objectFit = "contain";
                e.target.style.padding = "20px";
              }}
            />
            <Badge
              position="absolute"
              top={4}
              right={4}
              colorScheme={product.stock > 0 ? "green" : "red"}
              fontSize="sm"
              px={3}
              py={1}
              borderRadius="full"
            >
              {product.stock > 0 ? "In Stock" : "Out of Stock"}
            </Badge>
          </Box>

          {/* Product Details */}
          <Box p={8}>
            <VStack spacing={6} align="stretch">
              {/* Product Name */}
              <Heading
                size="xl"
                color="gray.800"
                fontWeight="bold"
                lineHeight="shorter"
              >
                {product.name}
              </Heading>

              {/* Category */}
              <Text color="blue.500" fontSize="lg" fontWeight="semibold">
                {product.category}
              </Text>

              {/* Price */}
              <Box>
                <Text
                  fontSize="3xl"
                  fontWeight="bold"
                  color="green.500"
                  display="flex"
                  alignItems="center"
                  gap={2}
                >
                  <Icon as={FiTag} />
                  ${product.price}
                </Text>
              </Box>

              <Divider />

              {/* Product Info */}
              <Stack spacing={4}>
                <Box>
                  <Text fontSize="lg" fontWeight="semibold" color="gray.700" mb={2}>
                    Product Information
                  </Text>
                  <Text color={textColor} lineHeight="tall">
                    {product.info}
                  </Text>
                </Box>

                {/* Additional Details */}
                <Stack direction="row" spacing={6} flexWrap="wrap">
                  <Box>
                    <Text fontSize="sm" fontWeight="medium" color="gray.500" mb={1}>
                      Product ID
                    </Text>
                    <Text fontSize="sm" color={textColor} fontFamily="mono">
                      {product._id}
                    </Text>
                  </Box>
                  <Box>
                    <Text fontSize="sm" fontWeight="medium" color="gray.500" mb={1}>
                      Stock Available
                    </Text>
                    <Text
                      fontSize="sm"
                      color={product.stock > 0 ? "green.600" : "red.600"}
                      fontWeight="medium"
                      display="flex"
                      alignItems="center"
                      gap={1}
                    >
                      <Icon as={FiPackage} />
                      {product.stock} units
                    </Text>
                  </Box>
                </Stack>
              </Stack>

              <Divider />

              {/* Add to Cart Button: Only for logged in users */}
              {user && (
                <Button
                  colorScheme={product.stock > 0 ? "teal" : "gray"}
                  size="lg"
                  height="56px"
                  fontSize="xl"
                  fontWeight="extrabold"
                  leftIcon={<FiShoppingCart size={28} />}
                  px={10}
                  py={7}
                  shadow="2xl"
                  letterSpacing="wide"
                  onClick={() => {
                    addToCart(product);
                    toast({
                      title: "Success",
                      description: `${product.name} added to cart!`,
                      status: "success",
                      duration: 3000,
                      isClosable: true,
                    });
                  }}
                  isDisabled={product.stock === 0}
                  _hover={product.stock > 0 ? {
                    bg: "teal.600",
                    color: "white",
                    transform: "scale(1.04)",
                    shadow: "xl",
                  } : {}}
                  _active={product.stock > 0 ? { bg: "teal.700" } : {}}
                  transition="all 0.2s"
                  borderRadius="2xl"
                >
                  {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                </Button>
              )}
            </VStack>
          </Box>
        </VStack>
      </Box>
    </Container>
  );
};

export default ProductDetailPage;