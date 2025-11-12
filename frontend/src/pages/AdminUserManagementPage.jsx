import React, { useEffect, useState } from "react";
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
  HStack,
  Badge,
  Icon,
  useColorModeValue,
  Spinner,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  useDisclosure,
  List,
  ListItem,
  ListIcon,
  Input,
} from "@chakra-ui/react";
import { useAdminStore } from "../store/admin";
import { useAuthStore } from "../store/auth";
import { useNavigate } from "react-router-dom";
import { FiUser, FiShield, FiTrash2, FiRefreshCw, FiEye, FiClock } from "react-icons/fi";

const AdminUserManagementPage = () => {
  const { users, fetchUsers, banUser, unbanUser, resetPassword, fetchUserActivity } = useAdminStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const toast = useToast();
  const bgColor = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const [activityLogs, setActivityLogs] = useState([]);
  const [activityUser, setActivityUser] = useState(null);
  const [resetUserId, setResetUserId] = useState(null);
  const [resetPasswordValue, setResetPasswordValue] = useState("");
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isResetOpen, onOpen: onResetOpen, onClose: onResetClose } = useDisclosure();

  useEffect(() => {
    if (!user || !user.isAdmin) {
      navigate("/login");
    } else {
      fetchUsers();
    }
  }, [user, fetchUsers, navigate]);

  const handleBanUser = async (id) => {
    const { success, message } = await banUser(id);
    if (success) {
      toast({ title: "User banned", status: "success", isClosable: true });
    } else {
      toast({ title: "Error", description: message, status: "error", isClosable: true });
    }
  };

  const handleUnbanUser = async (id) => {
    const { success, message } = await unbanUser(id);
    if (success) {
      toast({ title: "User unbanned", status: "success", isClosable: true });
    } else {
      toast({ title: "Error", description: message, status: "error", isClosable: true });
    }
  };

  const handleResetPassword = (id) => {
    setResetUserId(id);
    setResetPasswordValue("");
    onResetOpen();
  };

  const handleResetPasswordSubmit = async () => {
    if (!resetPasswordValue) {
      toast({ title: "Error", description: "Password cannot be empty", status: "error", isClosable: true });
      return;
    }
    const { success, message } = await resetPassword(resetUserId, resetPasswordValue);
    if (success) {
      toast({ title: "Password reset", status: "success", isClosable: true });
      onResetClose();
    } else {
      toast({ title: "Error", description: message, status: "error", isClosable: true });
    }
  };

  const handleViewActivity = async (id) => {
    const { success, activity, message } = await fetchUserActivity(id);
    if (success) {
      setActivityLogs(activity);
      setActivityUser(users.find(u => u._id === id));
      onOpen();
    } else {
      toast({ title: "Error", description: message, status: "error", isClosable: true });
    }
  };

  return (
    <Container maxW="container.xl" py={12}>
      <VStack spacing={8}>
        <Box textAlign="center" w="full">
          <HStack justifyContent="center" spacing={3} mb={4}>
            <Icon as={FiShield} boxSize={8} color="blue.500" />
            <Heading as="h1" size="2xl" color="gray.700" fontWeight="bold">
              Admin: User Management
            </Heading>
          </HStack>
          <Text color="gray.600" fontSize="lg">
            View, ban, reset passwords, and see user activity
          </Text>
        </Box>
        <Box w="full" bg={bgColor} borderColor={borderColor} borderWidth="1px" shadow="xl" borderRadius="2xl" p={6}>
          {users.length === 0 ? (
            <VStack><Spinner /> <Text>No users found.</Text></VStack>
          ) : (
            <Table variant="simple" size="lg">
              <Thead>
                <Tr>
                  <Th><Icon as={FiUser} /> Name</Th>
                  <Th>Email</Th>
                  <Th>Admin</Th>
                  <Th>Status</Th>
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {users.map(u => (
                  <Tr key={u._id}>
                    <Td>{u.name}</Td>
                    <Td>{u.email}</Td>
                    <Td>{u.isAdmin ? <Badge colorScheme="green">Yes</Badge> : <Badge>No</Badge>}</Td>
                    <Td>{u.isBanned ? <Badge colorScheme="red">Banned</Badge> : <Badge colorScheme="green">Active</Badge>}</Td>
                    <Td>
                      <HStack>
                        {u.isBanned ? (
                          <Button colorScheme="green" size="sm" leftIcon={<FiShield />} onClick={() => handleUnbanUser(u._id)}>
                            Unban
                          </Button>
                        ) : (
                          <Button colorScheme="red" size="sm" leftIcon={<FiTrash2 />} onClick={() => handleBanUser(u._id)}>
                            Ban
                          </Button>
                        )}
                        <Button colorScheme="blue" size="sm" leftIcon={<FiRefreshCw />} onClick={() => handleResetPassword(u._id)}>
                          Reset Password
                        </Button>
                        <Button colorScheme="gray" size="sm" leftIcon={<FiEye />} onClick={() => handleViewActivity(u._id)}>
                          Activity
                        </Button>
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          )}
        </Box>
        <Modal isOpen={isOpen} onClose={onClose} size="lg">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>User Activity {activityUser && `- ${activityUser.name}`}</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              {activityLogs.length === 0 ? (
                <Text>No activity found for this user.</Text>
              ) : (
                <List spacing={3}>
                  {activityLogs.map((log) => (
                    <ListItem key={log._id}>
                      <ListIcon as={FiClock} color="blue.500" />
                      <b>{log.action}</b> - {log.details} <br />
                      <Text as="span" color="gray.500" fontSize="sm">{new Date(log.createdAt).toLocaleString()}</Text>
                    </ListItem>
                  ))}
                </List>
              )}
            </ModalBody>
          </ModalContent>
        </Modal>
        <Modal isOpen={isResetOpen} onClose={onResetClose} size="md">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Reset User Password</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <VStack spacing={4}>
                <Input
                  placeholder="New Password"
                  type="password"
                  value={resetPasswordValue}
                  onChange={e => setResetPasswordValue(e.target.value)}
                />
                <Button colorScheme="blue" onClick={handleResetPasswordSubmit} w="full">Reset Password</Button>
              </VStack>
            </ModalBody>
          </ModalContent>
        </Modal>
      </VStack>
    </Container>
  );
};

export default AdminUserManagementPage;
