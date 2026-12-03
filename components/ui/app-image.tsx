import Image, { ImageProps } from "next/image";

type Props = ImageProps;

export default function AppImage(props: Props) {
  return (
    <Image
      {...props}
      sizes={props.sizes ?? "(max-width: 768px) 100vw, 300px"}
      priority
    />
  );
}