import { createServer } from "node:http";

import type { Server } from "node:http";

import { Router } from "./router.js";
import { createRequestHandler } from "./request-handler.js";
import { validateObject } from "../validation/validate-object.js";
import {
    validatePositiveInteger,
    validateRequiredString
} from "../validation/validators.js";

interface TestValidationInput {
    customerName: string;
    quantity: number;
}

export function createAppServer(): Server {
    const router = new Router();

    router.register("GET", "/health", (context) => {
        context.json({
            status: "ok",
            service: "nutri-kulcha-api"
        });
    });

    router.register("GET", "/api/v1/products", (context) => {
        context.json({
            message: "Product list endpoint",
            products: []
        });
    });

    router.register(
        "GET",
        "/api/v1/products/:productId",
        (context) => {
            context.json({
                message: "Product details endpoint",
                productId: context.params.productId
            });
        }
    );

    router.register("POST", "/api/v1/test-body", async (context) => {
        const body = await context.jsonBody();

        context.json({
            message: "Body received successfully",
            received: body
        });
    });
    router.register(
        "POST",
        "/api/v1/test-validation",
        async (context) => {
            const body = await context.jsonBody<unknown>();

            const result = validateObject<TestValidationInput>(
                body,
                ["customerName", "quantity"],
                (input) => [
                    ...validateRequiredString(
                        input.customerName,
                        "customerName",
                        2,
                        100
                    ),
                    ...validatePositiveInteger(
                        input.quantity,
                        "quantity"
                    )
                ],
                (input) => ({
                    customerName: (input.customerName as string).trim(),
                    quantity: input.quantity as number
                })
            );

            if (!result.success) {
                context.json({
                    error: "VALIDATION_ERROR",
                    issues: result.issues
                }, 400);

                return;
            }

            context.json({
                message: "Request validated successfully",
                data: result.data
            });
        }
    );
    return createServer(createRequestHandler(router));
}