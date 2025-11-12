import React, { useState } from "react";
import { 
  Box, 
  Button, 
  Heading, 
  HStack, 
  IconButton, 
  Image, 
  Input, 
  Modal, 
  ModalBody, 
  ModalCloseButton, 
  ModalContent, 
  ModalFooter, 
  ModalHeader, 
  ModalOverlay, 
  Text, 
  useColorModeValue, 
  useDisclosure, 
  useToast, 
  VStack 
} from "@chakra-ui/react";
import { AddIcon, DeleteIcon, EditIcon } from "@chakra-ui/icons";
import { useProductStore } from "../store/product";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/auth";


const ProductCard = ({ product }) => {
  const [updatedProduct, setUpdatedProduct] = useState(product);
  const textColor = useColorModeValue("gray.600", "gray.200");
  const bg = useColorModeValue("white", "gray.800");

  const { deleteProduct, updateProduct, addToCart } = useProductStore();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  // Handle Delete Product
  const handleDeleteProduct = async (pid) => {
    const { success, message } = await deleteProduct(pid);
    if (!success) {
      toast({
        title: "Error",
        description: message,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } else {
      toast({
        title: "Success",
        description: "Product deleted successfully!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // Handle Update Product
  const handleUpdateProduct = async (pid, updatedProduct) => {
    // Validate and sanitize stock and price
    const sanitizedProduct = {
      ...updatedProduct,
      price: Number(updatedProduct.price),
      stock: Number(updatedProduct.stock),
    };
    if (
      !sanitizedProduct.name ||
      isNaN(sanitizedProduct.price) ||
      !sanitizedProduct.image ||
      !sanitizedProduct.info ||
      isNaN(sanitizedProduct.stock)
    ) {
      toast({
        title: "Error",
        description: "Please fill in all fields with valid values.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    const { success, message } = await updateProduct(pid, sanitizedProduct);
    onClose();
    if (!success) {
      toast({
        title: "Error",
        description: message,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } else {
      toast({
        title: "Success",
        description: "Product updated successfully",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // Handle Add to Cart
  const handleAddToCart = () => {
    addToCart(product);
    toast({
      title: "Success",
      description: `${product.name} added to cart`,
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  };

  return (
    <Box
      shadow={"lg"}
      rounded={"lg"}
      overflow={"hidden"}
      transition={"all 0.3s"}
      _hover={{ transform: "translateY(-5px)", shadow: "xl" }}
      bg={bg}
    >
      <Image src={product.image} alt={product.name} h={48} w="full" objectFit="cover" />
      <Box p={4}>
        <Heading as={"h3"} size={"md"} mb={2}>
          {product.name}
        </Heading>
        {/* Category Display */}
        <Text color="blue.500" fontSize="sm" fontWeight="semibold" mb={2}>
          {product.category}
        </Text>
        <Text fontWeight={"bold"} fontSize={"x-large"} color={textColor} mb={4}>
          ${product.price}
        </Text>
        <HStack spacing={2}>
          {/* Add to Cart Button */}
          <Button
            leftIcon={<AddIcon />}
            onClick={handleAddToCart}
            colorScheme="green"
            isDisabled={product.stock <= 0}
          >
            {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
          </Button>
          {/* Edit and Delete Buttons: Only for admin */}
          {user && user.isAdmin && (
            <>
              <IconButton icon={<EditIcon />} onClick={() => navigate(`/product/${product._id}/edit`)} colorScheme="blue" />
              <IconButton
                icon={<DeleteIcon />}
                onClick={() => handleDeleteProduct(product._id)}
                colorScheme="red"
              />
            </>
          )}
        </HStack>
      </Box>

      {/* Modal for Updating Product */}
      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Update Product</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <Input
                placeholder="Product Name"
                name="name"
                value={updatedProduct.name}
                onChange={(e) => setUpdatedProduct({ ...updatedProduct, name: e.target.value })}
              />
              <Input
                placeholder="Price"
                name="price"
                type="number"
                value={updatedProduct.price}
                onChange={(e) =>
                  setUpdatedProduct({ ...updatedProduct, price: e.target.value })
                }
              />
              <Input
                placeholder="Image URL"
                name="image"
                value={updatedProduct.image}
                onChange={(e) =>
                  setUpdatedProduct({ ...updatedProduct, image: e.target.value })
                }
              />
              <Input
                placeholder="Product Info"
                name="info"
                value={updatedProduct.info}
                onChange={(e) =>
                  setUpdatedProduct({ ...updatedProduct, info: e.target.value })
                }
              />
              <Input
                placeholder="Stock"
                name="stock"
                type="number"
                value={updatedProduct.stock}
                onChange={(e) =>
                  setUpdatedProduct({ ...updatedProduct, stock: e.target.value })
                }
              />
              {/* Category Select for Update */}
              <select
                name="category"
                value={updatedProduct.category || ''}
                onChange={e => setUpdatedProduct({ ...updatedProduct, category: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #CBD5E0', color: '#4A5568' }}
              >
                <option value="">Select Category</option>
                <option value="Electronics & Gadgets">Electronics & Gadgets</option>
                <option value="Fashion & Apparel">Fashion & Apparel</option>
                <option value="Beauty & Personal Care">Beauty & Personal Care</option>
                <option value="Home & Kitchen">Home & Kitchen</option>
                <option value="Fitness & Health">Fitness & Health</option>
                <option value="Toys & Hobbies">Toys & Hobbies</option>
                <option value="Books & Stationery">Books & Stationery</option>
                <option value="Food & Beverages">Food & Beverages</option>
                <option value="DIY & Tools">DIY & Tools</option>
              </select>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="blue"
              mr={3}
              onClick={() => handleUpdateProduct(product._id, updatedProduct)}
            >
              Update
            </Button>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default ProductCard;
