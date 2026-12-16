// Trans-T modifications, December 2026. GPL-3.0-or-later
package org.omegat;

import java.awt.Desktop;
import java.io.File;
import java.nio.file.Files;
import java.util.*;
import javax.swing.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.omegat.core.Core;
import org.omegat.core.data.*;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;

public final class TransT {
    public static void main(String[] args) throws Exception {
        if (args.length == 2 && args[0].equals("--extract")) {
            Files.writeString(new File(args[1]+".txt").toPath(), extract(new File(args[1])));
            return;
        }
        SwingUtilities.invokeLater(() -> {
            JFileChooser picker = new JFileChooser();
            picker.setMultiSelectionEnabled(true);
            picker.setFileFilter(new javax.swing.filechooser.FileNameExtensionFilter("Text PDFs", "pdf"));
            if (picker.showOpenDialog(null) != JFileChooser.APPROVE_OPTION) return;
            try {
                List<Object> docs = new ArrayList<>();
                for (File file : picker.getSelectedFiles()) {
                    String text = extract(file);
                    if (text.codePoints().anyMatch(c -> c == 0xfffd || (c < 32 && !Character.isWhitespace(c)))) {
                        JOptionPane.showMessageDialog(null, file.getName() + " contains unmapped characters. "
                            + "Check the text against the PDF before studying.");
                    }
                    docs.add(Map.of("name", file.getName(), "text", text));
                }
                send(docs);
            } catch (Exception e) { error(e); }
        });
    }
    static String extract(File file) throws Exception {
        try (PDDocument pdf = PDDocument.load(file, org.apache.pdfbox.io.MemoryUsageSetting.setupMixed(32000000))) {
            String text = new PDFTextStripper().getText(pdf);
            if (text.isBlank()) throw new Exception("No text in " + file.getName() + ". OCR required.");
            return text;
        }
    }
    public static void sendProject() {
        try {
            IProject project = Core.getProject();
            if (!project.isProjectLoaded()) throw new Exception("Open a project first.");
            List<Object> docs = new ArrayList<>();
            for (IProject.FileInfo file : project.getProjectFiles()) {
                List<String> segments = new ArrayList<>(), translations = new ArrayList<>();
                for (SourceTextEntry entry : file.entries) {
                    segments.add(entry.getSrcText());
                    translations.add(Objects.toString(project.getTranslationInfo(entry).getTranslationText(), ""));
                }
                if (!segments.isEmpty()) docs.add(Map.of("name",file.filePath, "lang",
                    project.getProjectProperties().getSourceLanguage().getLanguageCode(),
                    "segments",segments, "translations",translations));
            }
            send(docs);
        } catch(Exception e) { error(e); }
    }
    static void send(List<Object> docs) throws Exception {
        if (docs.isEmpty()) throw new Exception("No segments found.");
        JFileChooser save = new JFileChooser();
        save.setSelectedFile(new File("Reading.trans"));
        save.setDialogTitle("Save a reading copy, then drop it into Trans-T");
        if (save.showSaveDialog(null) != JFileChooser.APPROVE_OPTION) return;
        File out = save.getSelectedFile();
        if (!out.getName().endsWith(".trans")) out = new File(out + ".trans");
        if (out.exists() && JOptionPane.showConfirmDialog(null,"Replace " + out + "?",
                "Trans-T", JOptionPane.YES_NO_OPTION) != JOptionPane.YES_OPTION) return;
        new ObjectMapper().writeValue(out,docs);
        Desktop.getDesktop().browse(new File("Trans-T.html").toURI());
    }
    static void error(Exception e) {
        JOptionPane.showMessageDialog(null,e.toString(),"Trans-T",JOptionPane.ERROR_MESSAGE);
    }
}
