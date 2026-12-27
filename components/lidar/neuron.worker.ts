import { animateNetwork, type Viewport } from "./neuron";

let update: ReturnType<typeof animateNetwork>;
self.onmessage = ({
  data,
}: MessageEvent<OffscreenCanvas | Viewport | null>) => {
  if (data instanceof OffscreenCanvas) {
    update = animateNetwork(data, () => self.postMessage("ready"));
  } else {
    update(data);
  }
};
