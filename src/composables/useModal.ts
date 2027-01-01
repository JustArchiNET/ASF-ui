import { useRoute, useRouter } from 'vue-router';

/** Navigation for everything that is shown in a window. */
export default function useModal() {
  const route = useRoute();
  const router = useRouter();

  return {
    /** Goes to the page below the window */
    close: () => router.push({ name: route.meta.closeRoute }),
    /** Goes up by one level, like from "/bot/name/config" to "/bot/name" */
    back: () => router.push(route.path.slice(0, route.path.lastIndexOf('/'))),
  };
}
