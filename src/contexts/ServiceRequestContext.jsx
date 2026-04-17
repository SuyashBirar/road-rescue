import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { useNotifications } from "./NotificationContext";





























const ServiceRequestContext = createContext(undefined);

export const ServiceRequestProvider = ({ children }) => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [requests, setRequests] = useState([]);
  const [activeRequest, setActiveRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const savedRequests = localStorage.getItem("roadrescue-requests");
    if (savedRequests) {
      const parsedRequests = JSON.parse(savedRequests).map((request) => ({
        ...request,
        createdAt: new Date(request.createdAt),
        estimatedArrival: request.estimatedArrival ? new Date(request.estimatedArrival) : undefined
      }));
      setRequests(parsedRequests);

      if (user) {
        const activeReq = parsedRequests.find(
          (req) =>
          (user.type === "user" && req.userId === user.id ||
          user.type === "provider" && req.providerId === user.id) &&
          ["pending", "accepted", "inProgress"].includes(req.status)
        );
        setActiveRequest(activeReq || null);
      }
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem("roadrescue-requests", JSON.stringify(requests));
  }, [requests]);

  const createRequest = async (
  serviceType,
  description,
  location) =>
  {
    if (!user) throw new Error("User must be logged in to create a request");

    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const newRequest = {
      id: `request-${Date.now()}`,
      userId: user.id,
      serviceType,
      description,
      location,
      status: "pending",
      createdAt: new Date()
    };

    setRequests((prev) => [newRequest, ...prev]);
    setActiveRequest(newRequest);

    addNotification(
      "Service Request Created",
      `Your ${serviceType} request has been submitted and providers are being notified.`,
      "success"
    );

    setIsLoading(false);

    if (process.env.NODE_ENV !== "production") {
      setTimeout(() => {
        acceptRequest(newRequest.id, "provider-123", Math.floor(Math.random() * 15) + 5);
      }, 10000);
    }
  };

  const cancelRequest = async (requestId) => {
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    setRequests((prev) =>
    prev.map((req) =>
    req.id === requestId ?
    { ...req, status: "cancelled" } :
    req
    )
    );

    if (activeRequest?.id === requestId) {
      setActiveRequest(null);
    }

    addNotification(
      "Request Cancelled",
      "Your service request has been cancelled.",
      "info"
    );

    setIsLoading(false);
  };

  const acceptRequest = async (requestId, providerId, estimatedMinutes) => {
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const estimatedArrival = new Date();
    estimatedArrival.setMinutes(estimatedArrival.getMinutes() + estimatedMinutes);

    setRequests((prev) =>
    prev.map((req) =>
    req.id === requestId ?
    {
      ...req,
      status: "accepted",
      providerId,
      estimatedArrival
    } :
    req
    )
    );

    const updatedRequest = requests.find((req) => req.id === requestId);
    if (updatedRequest) {
      setActiveRequest({
        ...updatedRequest,
        status: "accepted",
        providerId,
        estimatedArrival
      });

      addNotification(
        "Request Accepted",
        `A service provider has accepted your request and will arrive in approximately ${estimatedMinutes} minutes.`,
        "success"
      );
    }

    setIsLoading(false);

    if (process.env.NODE_ENV !== "production") {
      setTimeout(() => {
        setRequests((prev) =>
        prev.map((req) =>
        req.id === requestId ?
        { ...req, status: "inProgress" } :
        req
        )
        );

        const inProgressRequest = requests.find((req) => req.id === requestId);
        if (inProgressRequest) {
          setActiveRequest({
            ...inProgressRequest,
            status: "inProgress"
          });

          addNotification(
            "Service In Progress",
            "The service provider has started working on your request.",
            "info"
          );
        }
      }, 15000);
    }
  };

  const completeRequest = async (requestId) => {
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    setRequests((prev) =>
    prev.map((req) =>
    req.id === requestId ?
    { ...req, status: "completed" } :
    req
    )
    );

    if (activeRequest?.id === requestId) {
      setActiveRequest(null);
    }

    addNotification(
      "Service Completed",
      "Your service request has been completed. Thank you for using RoadRescue Connect!",
      "success"
    );

    setIsLoading(false);
  };

  return (
    <ServiceRequestContext.Provider
      value={{
        requests,
        activeRequest,
        createRequest,
        cancelRequest,
        acceptRequest,
        completeRequest,
        isLoading
      }}>
      
      {children}
    </ServiceRequestContext.Provider>);

};

export const useServiceRequest = () => {
  const context = useContext(ServiceRequestContext);
  if (context === undefined) {
    throw new Error("useServiceRequest must be used within a ServiceRequestProvider");
  }
  return context;
};