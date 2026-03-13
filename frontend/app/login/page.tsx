"use client";

import { Button } from "@/components/ui/button";
import Cookies from "js-cookie";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAppData, user_service } from "@/context/appContext";
import { FcGoogle } from "react-icons/fc";
import toast from "react-hot-toast";
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { redirect } from "next/navigation";
import Loading from "@/components/ui/loading";

const LoginPage = () => {
  const { isAuth, user, setIsAuth, setLoading, loading, setUser } =
    useAppData();

  if (isAuth) {
    return redirect("/");
  }
  console.log(user);

  const responseGoogle = async (authResult: any) => {
    setLoading(true);
    try {
      const result = await axios.post<any>(`${user_service}/api/v1/login`, {
        code: authResult["code"],
      });
      Cookies.set("token", result.data.token, {
        expires: 5,
        secure: true,
        path: "/",
      });
      toast.success(result.data.message);
      setIsAuth(true);
      setLoading(false);
      setUser(result.data.user);
    } catch (error) {
      console.log("error :", error);
      toast.error("Problem while logging user...");
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: responseGoogle,
    onError: () => toast.error("Google login failed"),
    flow: "auth-code",
  });

  return (
    <>
      {loading ? (
        <Loading />
      ) : (
        <div className="w-[350px] m-auto mt-[200px]">
          <Card className="w-[350px]">
            <CardHeader className="text-xl ">
              <CardTitle>Login to The Reading Retreat</CardTitle>
              <CardDescription>Your go to blog app</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={googleLogin}>
                <FcGoogle className="text-xl" /> Login with google
              </Button>
            </CardContent>
            <CardFooter className="flex-col gap-2"></CardFooter>
          </Card>
        </div>
      )}
    </>
  );
};

export default LoginPage;
