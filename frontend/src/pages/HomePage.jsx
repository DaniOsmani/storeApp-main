import { Container, VStack, Text, SimpleGrid, Button, HStack, Box, Wrap, WrapItem } from '@chakra-ui/react';
import React, { useEffect, useState } from 'react';
import { useProductStore } from '../store/product';
import ProductCard from '../components/ProductCard';
import { useNavigate } from 'react-router-dom';


const HomePage = () => {

  const { fetchProducts, products, pages, currentPage } = useProductStore();
  const [page, setPage] = useState(1); // State to track the current page
  const [selectedCategory, setSelectedCategory] = useState('All');
  const navigate = useNavigate();

  const categories = [
    'All',
    'Electronics & Gadgets',
    'Fashion & Apparel',
    'Beauty & Personal Care',
    'Home & Kitchen',
    'Fitness & Health',
    'Toys & Hobbies',
    'Books & Stationery',
    'Food & Beverages',
    'DIY & Tools',
  ];


  useEffect(() => {
    fetchProducts(page, 9, selectedCategory); // Fetch products based on the current page and selected category
  }, [page, selectedCategory, fetchProducts]);


  const handlePageChange = (newPage) => {
    setPage(newPage); // Set the new page number when pagination is clicked
  };

  // When category changes, reset page to 1
  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setPage(1);
  };


  // No need to filter on frontend, products are already filtered from backend
  const filteredProducts = products;

  return (
    <Container maxW={"container.xl"} py={12}>
      <VStack spacing={8}>
        <Text
          fontSize={"30"}
          fontWeight={"bold"}
          textAlign={"center"}
          bgGradient={"linear(to-r, cyan.400, blue.500)"}
          bgClip={"text"}
        >
          Current Products 🛍️
        </Text>

        {/* Category Filter */}
        <Wrap spacing={3} justify="center">
          {categories.map((cat) => (
            <WrapItem key={cat}>
              <Button
                colorScheme={selectedCategory === cat ? "blue" : "gray"}
                variant={selectedCategory === cat ? "solid" : "outline"}
                onClick={() => handleCategoryChange(cat)}
                size="sm"
                fontWeight="bold"
                px={4}
                py={2}
                borderRadius="full"
                shadow={selectedCategory === cat ? "md" : undefined}
              >
                {cat}
              </Button>
            </WrapItem>
          ))}
        </Wrap>

        <SimpleGrid
          columns={{
            base: 1,
            md: 2,
            lg: 3,
          }}
          spacing={10}
          w={"full"}
        >
          {filteredProducts.map((product) => (
            <Box
              key={product._id}
              cursor="pointer"
              onClick={e => {
                // Prevent navigation if a button or icon inside ProductCard is clicked
                if (
                  e.target.closest('button') ||
                  e.target.closest('[role="button"]')
                ) return;
                navigate(`/product/${product._id}`);
              }}
            >
              <ProductCard product={product} />
            </Box>
          ))}
        </SimpleGrid>

        {/* Pagination Controls */}
        {pages > 1 && ( // Only show pagination if there are more than 1 page
          <HStack spacing={2} mt={4}>
            <Button
              onClick={() => handlePageChange(page - 1)}
              isDisabled={page === 1} // Disable previous button if on the first page
            >
             
            </Button>
            {[...Array(pages).keys()].map((x) => (
              <Button
                key={x + 1}
                onClick={() => handlePageChange(x + 1)}
                isDisabled={page === x + 1} // Disable current page button
              >
                {x + 1}
              </Button>
            ))}
            <Button
              onClick={() => handlePageChange(page + 1)}
              isDisabled={page === pages} // Disable next button if on the last page
            >
            
            </Button>
          </HStack>
        )}

        {products.length === 0 && (
          <Text
            fontSize={"xl"}
            textAlign={"center"}
            fontWeight={"bold"}
            color={"gray.500"}
          >
            No products found 😞
          </Text>
        )}
      </VStack>
    </Container>
  );
};

export default HomePage;
