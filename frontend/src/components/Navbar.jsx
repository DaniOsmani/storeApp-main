import {
  Button,
  Container,
  Flex,
  HStack,
  Text,
  useColorMode,
  Image,
} from "@chakra-ui/react";
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { PlusSquareIcon } from "@chakra-ui/icons";
import { IoMoon } from "react-icons/io5";
import { LuSun } from "react-icons/lu";
import { useAuthStore } from "../store/auth";

const Navbar = () => {
  const { colorMode, toggleColorMode } = useColorMode();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <Container maxW={"1140px"} px={4}>
      <Flex
        h={16}
        alignItems={"center"}
        justifyContent={"space-between"}
        flexDir={{ base: "column", sm: "row" }}
      >
        <HStack spacing={2} alignItems="center">
          <Link
            to={"/"}
            style={{
              display: "flex",
              alignItems: "flex-end",
              textDecoration: "none",
              marginTop: 100,
            }}
          >
            <Image
              src="/astore.png"
              alt="Astore Logo"
              marginTop={25}
              boxSize={{ base: "120px", sm: "140px" }}
              objectFit="contain"
              display="inline-block"
              mr={2}
            />
            <Text
              fontSize={{ base: "22px", sm: "28px" }}
              fontWeight={"bold"}
              textTransform={"uppercase"}
              textAlign={"center"}
              bgGradient={"linear(to-r, cyan.400, blue.500)"}
              bgClip={"text"}
            ></Text>
          </Link>
        </HStack>
        <HStack spacing={2} alignItems={"center"}>
          {user && user.isAdmin && (
            <Link to={"/create"}>
              <Button>
                <PlusSquareIcon fontSize={20} />
              </Button>
            </Link>
          )}
          <Link to="/cart">
            <Button>Cart 🛒</Button>
          </Link>
          {!user && (
            <>
              <Link to="/register">
                <Button>Register</Button>
              </Link>
              <Link to="/login">
                <Button>Login</Button>
              </Link>
            </>
          )}
          {user && (
            <>
              <Link to="/orders">
                <Button colorScheme="teal">My Orders</Button>
              </Link>
              <Button colorScheme="red" onClick={handleLogout}>
                Logout
              </Button>
            </>
          )}
          <Button onClick={toggleColorMode}>
            {colorMode === "light" ? <IoMoon /> : <LuSun size="20" />}
          </Button>
        </HStack>
      </Flex>
    </Container>
  );
};

export default Navbar;
