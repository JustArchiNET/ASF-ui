import { useRoute, useRouter } from 'vue-router';

/** Navigation for everything that is shown in a window. */
export default function useModal() {
  const route = useRoute();
  const router = useRouter();

  /** Goes to the page below the window */
  const close = () => router.push({ name: route.meta.closeRoute });

  return {
    close,
    /** Goes up by one level, like from "/bot/name/config" to "/bot/name" */
    back: () => router.push(route.path.slice(0, route.path.lastIndexOf('/'))),
    /** Goes to where the user came from, which can be anywhere outside of ASF-ui if the window was opened directly */
    leave: () => (window.history.state?.back ? router.back() : close()),
  };
}
