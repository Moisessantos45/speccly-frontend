export default defineNuxtRouteMiddleware(async (to, _) => {
	const authStore = useAuthStore();
	const userStore = useUserStore();

	const path = to.path.length > 1 && to.path.endsWith("/") ? to.path.slice(0, -1) : to.path;

	const publicPaths = ["/", "/login", "/register"];
	const isPublicRoute =
		publicPaths.includes(path) ||
		path.startsWith("/forgot-password") ||
		path.startsWith("/confirm-account");

	const requiresAuth =
		!isPublicRoute || to.meta.requiresAuth === true || Boolean(to.meta.roles);

	if (!authStore.authenticated && !authStore.loading) {
		await authStore.getSession();
	}

	if (requiresAuth && !authStore.authenticated) {
		return navigateTo("/login");
	}

	const getProfilePath = (): string => {
		return "/profile";
	};

	const targetProfile = getProfilePath();

	if (authStore.authenticated) {
		await userStore.getUser();
	}

	const isLoginPage =
		path === "/" || path === "/login" || path === "/register";
	if (authStore.authenticated && isLoginPage) {
		if (authStore.authData?.fullProfile === false) {
			return navigateTo(targetProfile);
		}

		return navigateTo("/login");
	}

	const profileIncomplete =
		authStore.authenticated && authStore.authData?.fullProfile === false;

	if (profileIncomplete && to.path !== targetProfile) {
		return navigateTo(targetProfile);
	}

	const allProfilePaths = ["/profile"];
	if (
		authStore.authenticated &&
		allProfilePaths.includes(to.path) &&
		to.path !== targetProfile
	) {
		return navigateTo(targetProfile);
	}

	if (authStore.authenticated && !profileIncomplete) {
		return navigateTo("/profile");
	}

	// if (to.meta.roles && authStore.authData. === 0) {
	// 	return navigateTo("/login");
	// }

	// if (to.meta.roles) {
	// 	const allowedRoles = Array.isArray(to.meta.roles)
	// 		? to.meta.roles
	// 		: serializeToJson(to.meta.roles, []);

	// 	if (!allowedRoles.includes(userRole)) {
	// 		let home = "/login";
	// 		if (userRole === 1) home = "/admin";
	// 		else if (userRole === 2) home = "/manager";
	// 		else if (userRole === 3) {
	// 			home = instructorStore.userForm.statusId !== 2 ? "/instructor/pending" : "/instructor";
	// 		} else if (userRole === 4) home = "/user";

	// 		if (to.path !== home) {
	// 			return navigateTo(home);
	// 		}
	// 	}
	// }
});

function isExistValueId(value: number | undefined): boolean {
	return value !== undefined && value !== null && value > 0;
}
