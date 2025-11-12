import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Container,
  Heading,
  Input,
  VStack,
  useToast,
  Select,
} from "@chakra-ui/react";
import { useProductStore } from "../store/product";

const EditProductPage = () => {
  const { id } = useParams();
  const { products, updateProduct, fetchProducts } = useProductStore();
  const [form, setForm] = useState({
    name: "",
    price: "",
    image: "",
    info: "",
    stock: "",
    category: "",
  });
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      let product = products.find((p) => p._id === id);
      if (!product) {
        await fetchProducts();
        product = products.find((p) => p._id === id);
      }
      if (product) {
        setForm({
          name: product.name,
          price: product.price,
          image: product.image,
          info: product.info,
          stock: product.stock,
          category: product.category || "",
        });
      }
      setLoading(false);
    };
    fetchProduct();
    // eslint-disable-next-line
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Validate and sanitize stock and price
    const sanitizedForm = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
    };
    if (
      !sanitizedForm.name ||
      isNaN(sanitizedForm.price) ||
      !sanitizedForm.image ||
      !sanitizedForm.info ||
      isNaN(sanitizedForm.stock) ||
      !sanitizedForm.category
    ) {
      toast({
        title: "Error",
        description: "Please fill in all fields with valid values.",
        status: "error",
        isClosable: true,
      });
      return;
    }
    const { success, message } = await updateProduct(id, sanitizedForm);
    if (success) {
      toast({ title: "Product updated!", status: "success", isClosable: true });
      navigate("/");
    } else {
      toast({
        title: "Error",
        description: message,
        status: "error",
        isClosable: true,
      });
    }
  };

  if (loading) return <Box p={8}>Loading...</Box>;

  return (
    <Container maxW="container.sm">
      <VStack spacing={8}>
        <Heading as="h1" size="2xl" textAlign="center" mb={8}>
          Edit Product
        </Heading>
        <Box w="full" p={6} rounded="lg" shadow="md" bg="white">
          <form onSubmit={handleSubmit}>
            <VStack spacing={4}>
              <Input
                name="name"
                placeholder="Product Name"
                value={form.name}
                onChange={handleChange}
              />
              <Input
                name="price"
                placeholder="Price"
                type="number"
                value={form.price}
                onChange={handleChange}
              />
              <Input
                name="image"
                placeholder="Image URL"
                value={form.image}
                onChange={handleChange}
              />
              <Input
                name="info"
                placeholder="Product Info"
                value={form.info}
                onChange={handleChange}
                as="textarea"
                rows={5}
              />
              <Input
                name="stock"
                placeholder="Stock"
                type="number"
                value={form.stock}
                onChange={handleChange}
              />
              <Select
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="Select category"
              >
                <option>Electronics & Gadgets</option>
                <option>Fashion & Apparel</option>
                <option>Beauty & Personal Care</option>
                <option>Home & Kitchen</option>
                <option>Fitness & Health</option>
                <option>Toys & Hobbies</option>
                <option>Books & Stationery</option>
                <option>Food & Beverages</option>
                <option>DIY & Tools</option>
              </Select>
              <Button colorScheme="blue" type="submit" w="full">
                Update Product
              </Button>
            </VStack>
          </form>
        </Box>
      </VStack>
    </Container>
  );
};

export default EditProductPage;
