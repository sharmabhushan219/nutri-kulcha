export type RouteParams = Record<string, string>;

export function matchRoute(
    routePattern: string,
    requestPath: string
): RouteParams | null {
    const routeSegments = getSegments(routePattern);
    const requestSegments = getSegments(requestPath);

    if(routeSegments.length !== requestSegments.length){
        return null;
    }

    const params: RouteParams = {};
    for(let index = 0; index < routeSegments.length; index++){
        const routeSegment = routeSegments[index];
        const requestSegment = requestSegments[index];
        if(routeSegment === undefined || requestSegment === undefined){
            return null;
        }

        if(routeSegment.startsWith(':')){
            const paramName = routeSegment.slice(1);
            if(!paramName || paramName in params){
                return null;
            }
            try{
                params[paramName] = decodeURIComponent(requestSegment);
            }catch{
                return null;
            }
            continue;
        } 
        if(routeSegment !== requestSegment){
            return null;
        }
    }
    return params;
}

function getSegments(path: string): string[] {
    const normalizedPath = path.replace(/\/+$/, "") || "/";

    if (!normalizedPath.startsWith("/")) {
        return [];
    }
    if (normalizedPath === "/") {
        return [];
    }

    return normalizedPath.slice(1).split("/");
}