import { Router, Request, Response } from "express";
import { prisma } from "../prisma";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
    try {
        const jogos = await prisma.jogo.findMany({
            include: { genero: true, plataformas: true }
        });
        res.json(jogos);
    } catch (error) {
        res.status(500).json({ erro: "Erro ao buscar jogos." });
    }
});

router.get("/:id", async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (Number.isNaN(id)) {
            return res.status(400).json({ erro: "ID inválido." });
        }

        const jogo = await prisma.jogo.findUnique({
            where: { id },
            include: { genero: true, plataformas: true }
        });

        if (!jogo) {
            return res.status(404).json({ erro: "Jogo não encontrado." });
        }

        res.json(jogo);
    } catch (error) {
        res.status(500).json({ erro: "Erro ao buscar jogo." });
    }
});

router.post("/", async (req: Request, res: Response) => {
    try {
        const { titulo, idGenero, plataformaIds } = req.body;

        if (!titulo || titulo.trim() === "") {
            return res.status(400).json({ erro: "O campo titulo é obrigatório." });
        }

        if (!idGenero) {
            return res.status(400).json({ erro: "O campo idGenero é obrigatório." });
        }

        const genero = await prisma.genero.findUnique({
            where: { id: Number(idGenero) }
        });

        if (!genero) {
            return res.status(404).json({ erro: "Gênero não encontrado." });
        }

        const novoJogo = await prisma.jogo.create({
            data: {
                titulo: titulo.trim(),
                idGenero: Number(idGenero),
                plataformas: {
                    connect: Array.isArray(plataformaIds)
                        ? plataformaIds.map((pid: number) => ({ id: pid }))
                        : []
                }
            },
            include: { genero: true, plataformas: true }
        });

        res.status(201).json(novoJogo);
    } catch (error) {
        res.status(500).json({ erro: "Erro ao cadastrar jogo." });
    }
});

router.put("/:id", async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (Number.isNaN(id)) {
            return res.status(400).json({ erro: "ID inválido." });
        }

        const jogoExistente = await prisma.jogo.findUnique({ where: { id } });

        if (!jogoExistente) {
            return res.status(404).json({ erro: "Jogo não encontrado." });
        }

        const { titulo, idGenero, plataformaIds } = req.body;

        const jogoAtualizado = await prisma.jogo.update({
            where: { id },
            data: {
                titulo: titulo?.trim() ?? jogoExistente.titulo,
                idGenero: idGenero ? Number(idGenero) : jogoExistente.idGenero,
                plataformas: {
                    set: Array.isArray(plataformaIds)
                        ? plataformaIds.map((pid: number) => ({ id: pid }))
                        : undefined
                }
            },
            include: { genero: true, plataformas: true }
        });

        res.json(jogoAtualizado);
    } catch (error) {
        res.status(500).json({ erro: "Erro ao atualizar jogo." });
    }
});

router.delete("/:id", async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (Number.isNaN(id)) {
            return res.status(400).json({ erro: "ID inválido." });
        }

        const jogo = await prisma.jogo.findUnique({ where: { id } });

        if (!jogo) {
            return res.status(404).json({ erro: "Jogo não encontrado." });
        }

        await prisma.jogo.delete({ where: { id } });

        res.status(204).send();
    } catch (error) {
        res.status(500).json({ erro: "Erro ao deletar jogo." });
    }
});

export default router;
