import React, { useState } from "react";
import { Box, Button, Container, Heading, Input, VStack, useToast, useColorModeValue } from "@chakra-ui/react";
import { useAuthStore } from "../store/auth";
import { useNavigate } from "react-router-dom";

const RegisterPage = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const { register } = useAuthStore();
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { success, message } = await register(form.name, form.email, form.password);
    if (success) {
      toast({ title: "Registration successful!", status: "success", isClosable: true });
      navigate("/");
    } else {
      toast({ title: "Error", description: message, status: "error", isClosable: true });
    }
  };

  // Use color mode values for background and input text
  const boxBg = useColorModeValue("white", "gray.800");
  const inputBg = useColorModeValue("white", "gray.700");
  const inputColor = useColorModeValue("gray.800", "white");

  return (
    <Container maxW="container.sm">
      <VStack spacing={8}>
        <Heading as="h1" size="2xl" textAlign="center" mb={8}>
          Register
        </Heading>
        <Box w="full" p={6} rounded="lg" shadow="md" bg={boxBg}>
          <form onSubmit={handleSubmit}>
            <VStack spacing={4}>
              <Input
                name="name"
                placeholder="Name"
                value={form.name}
                onChange={handleChange}
                bg={inputBg}
                color={inputColor}
                _placeholder={{ color: useColorModeValue("gray.400", "gray.300") }}
              />
              <Input
                name="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                bg={inputBg}
                color={inputColor}
                _placeholder={{ color: useColorModeValue("gray.400", "gray.300") }}
              />
              <Input
                name="password"
                placeholder="Password"
                type="password"
                value={form.password}
                onChange={handleChange}
                bg={inputBg}
                color={inputColor}
                _placeholder={{ color: useColorModeValue("gray.400", "gray.300") }}
              />
              <Button colorScheme="blue" type="submit" w="full">
                Register
              </Button>
            </VStack>
          </form>
        </Box>
      </VStack>
    </Container>
  );
};

export default RegisterPage;
