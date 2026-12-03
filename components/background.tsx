import React from "react";
import Image from "next/image";
import BaybayInscribeBackgroundImage from "@/public/images/BaybayInscribe-BackgroundImage.webp";

const Background = () => {
  return (
    <Image
      src={BaybayInscribeBackgroundImage}
      alt="Background"
      fill
      priority
      className="object-cover object-bottom"
      quality={80}
      sizes="100vw"
    />
  );
};

export default Background;
