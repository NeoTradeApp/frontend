import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ThemeLayout from "./ThemeLayout";

import { setAuthentionStatus, setUser } from "@redux";
import { socketService } from "@services";
import { userProfileApi } from "@api";
import useWebSocket from "@hooks/useWebSocket";
import { WEB_SOCKET } from "@constants";

function Authenticated() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state) => state.user.isAuthenticated);
  const [sessionData] = useWebSocket(WEB_SOCKET.MESSAGE_TYPE.USER_SESSION.EXPIRED);

  const logout = () => {
    socketService.disconnect();

    navigate("/login");
    dispatch(setAuthentionStatus(false));
  };

  useEffect(() => {
    sessionData && logout();
  }, [sessionData]);

  useEffect(() => {
    if (isAuthenticated) {
      return;
    }

    userProfileApi()
      .then(({ data: userDetails }) => {
        dispatch(setAuthentionStatus(true));
        dispatch(setUser(userDetails));

        socketService.connect();
      })
      .catch((error) => {
        console.error(error);
        logout();
      });

    return () => {
      socketService.disconnect();
    };
  }, [isAuthenticated]);

  return (
    <>
      <ThemeLayout />
    </>
  );
}

export default Authenticated;
