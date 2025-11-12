import { Box, Button, Container, Heading, Input, useColorModeValue, VStack, useToast } from '@chakra-ui/react';
import React from 'react'
import { useState } from 'react'
import { useProductStore } from '../store/product';

const CreatePage = () => {
   const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    image: "",
    info: "",
    stock: "",
    category: "",
   });
   
   const toast = useToast()

   const {createProduct} = useProductStore()
   const handleAddProduct = async () => {
     // Validate and sanitize stock and price
     const sanitizedProduct = {
       ...newProduct,
       price: Number(newProduct.price),
       stock: Number(newProduct.stock),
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
         isClosable: true,
       });
       return;
     }
     const { success, message } = await createProduct(sanitizedProduct);
     if (!success) {
       toast({
         title: "Error",
         description: message,
         status: "error",
         isClosable: true,
       });
     } else {
       toast({
         title: "Success",
         description: message,
         status: "success",
         isClosable: true,
       });
     }
     setNewProduct({
       name: "",
       price: "",
       image: "",
       info: "",
       stock: "",
     });
   };
  return (
    <Container maxW={"container.sm"}>

        <VStack spacing={8}>

            <Heading as={"h1"} size={"2xl"} textAlign={"center"} mb={8}>
                Create new Product
            </Heading>

            <Box w={"full"} bg={useColorModeValue("white", "gray.800")} p={6} rounded={"lg"} shadow={"md"}>


                <VStack spacing={4}>
                    <Input 
                        placeholder='Product Name'
                        name='name'
                        value={newProduct.name}
                        onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value})}
                    />
                    <Input 
                        placeholder='Price'
                        name='price'
                        type='number'
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value})}
                    />
                    <Input 
                        placeholder='Image URL'
                        name='image'
                        value={newProduct.image}
                        onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value})}
                    />
                    <Input 
                        placeholder='Product Info'
                        name='info'
                        value={newProduct.info}
                        onChange={(e) => setNewProduct({ ...newProduct, info: e.target.value})}
                        as="textarea"
                        rows={5}
                    />
                    <Input 
                        placeholder='Stock'
                        name='stock'
                        type='number'
                        value={newProduct.stock}
                        onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value})}
                    />
                    <select
                        name="category"
                        value={newProduct.category}
                        onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}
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

                    <Button colorScheme='blue' onClick={handleAddProduct} w={'full'}>
                        Add Product
                    </Button>
                </VStack>

            </Box>
        </VStack>

    </Container>
  )
}

export default CreatePage