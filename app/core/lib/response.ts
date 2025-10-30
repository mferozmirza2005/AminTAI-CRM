import { NextResponse } from "next/server";

type Envelope<T> = {
    version: string;
    statusCode: number;
    message: string;
    isError: boolean | null;
    responseException: any | null;
    result: T;
};

export function ok<T>(result: T, message = "Successful", statusCode = 200) {
    const body: Envelope<T> = {
        version: "1.0.0.0",
        statusCode,
        message,
        isError: null,
        responseException: null,
        result,
    };
    return NextResponse.json(body, { status: statusCode });
}

export function fail(message: string, statusCode = 400, result: any = {}) {
    const body: Envelope<any> = {
        version: "1.0.0.0",
        statusCode,
        message,
        isError: true,
        responseException: null,
        result,
    };
    return NextResponse.json(body, { status: statusCode });
}


